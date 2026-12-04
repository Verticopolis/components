import * as Tone from "tone";
import { LightMonoSynth, LightPolySynth } from "./lightSynth";
import { LightNoiseSynth } from "./lightNoise";
import type { LobbyBand, NoteVoice } from "./toneMusicPart";

/**
 * The lobby band: the voices the "lobby" music style plays through (see
 * `./toneLobby.ts`). Elevator music in the old sense: an electric piano
 * comping, the owner's tunes on vibes, a round bass, brushes and a rim.
 *
 * Every voice is a light voice (`./lightSynth.ts`, `./lightNoise.ts`), so the
 * band costs nothing between notes. The electric piano and the vibes are
 * built from a few sine partials instead of an FM or detuned Tone synth, and
 * each has one slow tremolo: a native oscillator wobbling one gain, two nodes
 * that run while the band exists. The band is built only when a game picks
 * the lobby style, so a game that never does pays nothing for it.
 */

/** One note played as several sine partials: [frequency multiple, level, voice]. */
class PartialVoice implements NoteVoice {
  constructor(private readonly partials: ReadonlyArray<readonly [number, number, LightPolySynth]>) {}

  triggerAttackRelease(freq: number, dur: number, time: number, vel: number): void {
    for (const [mult, level, voice] of this.partials) voice.triggerAttackRelease(freq * mult, dur, time, vel * level);
  }
}

/** What the band keeps to let go: Tone nodes to dispose, native LFO pairs to stop. */
interface Owned {
  keep<T extends { dispose(): unknown }>(n: T): T;
  lfo(osc: OscillatorNode, amount: GainNode): void;
}

/** A gain whose level wobbles at `rate` Hz by `depth` (0..1) around 1 - depth/2. */
function tremolo(own: Owned, dest: Tone.InputNode, rate: number, depth: number): Tone.Gain {
  const gain = own.keep(new Tone.Gain(1 - depth / 2).connect(dest));
  const ctx = Tone.getContext();
  const lfo = ctx.createOscillator();
  const amount = ctx.createGain();
  own.lfo(lfo, amount);
  lfo.frequency.value = rate;
  amount.gain.value = depth / 2;
  lfo.connect(amount);
  Tone.connect(amount, gain.gain);
  lfo.start();
  return gain;
}

export interface LobbyVoices extends LobbyBand {
  /** The band's level stage, feeding the music bus; a crossfade rides it. */
  readonly level: Tone.Gain;
  dispose(): void;
}

/** Build the lobby band into `dest` (the music bus), at `level`. */
export function createLobbyVoices(dest: Tone.InputNode, level: number): LobbyVoices {
  const nodes: Array<{ dispose(): unknown }> = [];
  const lfos: Array<[OscillatorNode, GainNode]> = [];
  const own: Owned = {
    keep: (n) => (nodes.push(n), n),
    lfo: (osc, amount) => void lfos.push([osc, amount]),
  };
  const teardown = (): void => {
    for (const [lfo, amount] of lfos.splice(0)) {
      try {
        lfo.stop();
        lfo.disconnect();
        amount.disconnect();
      } catch {
        /* already stopped */
      }
    }
    for (const n of nodes.splice(0).reverse()) {
      try {
        n.dispose();
      } catch {
        /* already disposed */
      }
    }
  };
  try {
    return { ...buildBand(own, dest, level), dispose: teardown };
  } catch (err) {
    // A half-built band must not leave live nodes behind on the bus.
    teardown();
    throw err;
  }
}

type Envelope = Partial<{ attack: number; decay: number; sustain: number; release: number }>;

function buildBand(own: Owned, dest: Tone.InputNode, level: number): Omit<LobbyVoices, "dispose"> {
  const { keep } = own;
  const gain = keep(new Tone.Gain(level).connect(dest));
  // Bright enough for the bells, never harsh: the game bed's own filter is
  // much warmer (2400 Hz), which would dull the vibes.
  const tone = keep(new Tone.Filter({ type: "lowpass", frequency: 5200, Q: 0.5 }).connect(gain));
  const sines = (into: Tone.Gain, env: Envelope, db: number, max: number): LightPolySynth => {
    const v = keep(new LightPolySynth({ oscillator: { type: "sine" }, envelope: env }).connect(into));
    v.volume.value = db;
    v.maxPolyphony = max;
    return v;
  };

  // Electric piano: a sine body plus two short bell partials, the attack of
  // an FM tine without its synth. Slow tremolo, as a Rhodes has.
  const keysTrem = tremolo(own, tone, 4.2, 0.35);
  const keys = new PartialVoice([
    [1, 1, sines(keysTrem, { attack: 0.005, decay: 1.4, sustain: 0.25, release: 0.9 }, -20, 24)],
    [2, 0.35, sines(keysTrem, { attack: 0.003, decay: 0.35, sustain: 0, release: 0.3 }, -20, 24)],
    [4, 0.2, sines(keysTrem, { attack: 0.002, decay: 0.18, sustain: 0, release: 0.2 }, -20, 24)],
  ]);

  // Vibraphone: two sines a hair apart (the bars' shimmer) and a quiet
  // octave, under a faster tremolo (the motor).
  const vibTrem = tremolo(own, tone, 5.5, 0.25);
  const bar = { attack: 0.004, decay: 1.1, sustain: 0.15, release: 1.2 };
  const vibes = new PartialVoice([
    [1.0017, 0.7, sines(vibTrem, bar, -15, 12)],
    [0.9983, 0.7, sines(vibTrem, bar, -15, 12)],
    [2, 0.5, sines(vibTrem, { attack: 0.004, decay: 0.5, sustain: 0, release: 0.6 }, -30, 12)],
  ]);

  const bass = keep(
    new LightMonoSynth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.006, decay: 0.5, sustain: 0.35, release: 0.25 },
    }).connect(tone),
  );
  bass.volume.value = -9;

  const brushTone = keep(new Tone.Filter({ type: "bandpass", frequency: 6500, Q: 0.6 }).connect(gain));
  const brush = keep(
    new LightNoiseSynth({ envelope: { attack: 0.02, decay: 0.16, sustain: 0, release: 0.08 } }).connect(brushTone),
  );
  brush.volume.value = -27;
  const rimTone = keep(new Tone.Filter({ type: "bandpass", frequency: 1800, Q: 3 }).connect(gain));
  const rim = keep(
    new LightNoiseSynth({ envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 } }).connect(rimTone),
  );
  rim.volume.value = -24;

  return { level: gain, keys, vibes, bass, brush, rim };
}
