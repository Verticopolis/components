import * as Tone from "tone";
import { planNote, type EnvelopeShape, type ParamEvent } from "./lightEnvelope";

/**
 * A light noise voice: Tone.NoiseSynth's job (a brush swish, a rim click)
 * built the way the light synths build notes (see `./lightSynth.ts`). Each
 * hit is one native buffer source playing a shared second of white noise
 * through its own envelope gain, and both nodes are let go when the hit
 * ends, so the voice costs nothing between hits. The colour comes from the
 * filter the caller connects it to.
 */

/** Seconds of noise in the shared buffer; a hit loops it when longer. */
const NOISE_SECONDS = 1;
/** A hit this long past its stop is reaped even if `onended` never fired. */
const REAP_GRACE_S = 0.5;
/** Tone.NoiseSynth's envelope defaults. */
const NOISE_ENVELOPE: EnvelopeShape = { attack: 0.005, decay: 0.1, sustain: 0, release: 1, attackCurve: "linear" };

interface LiveHit {
  src: AudioBufferSourceNode;
  env: GainNode;
  stopAt: number;
}

export interface LightNoiseOptions {
  envelope?: Partial<EnvelopeShape>;
  /** Output level in decibels (Tone's `volume`). */
  volume?: number;
}

/** One buffer of white noise per audio context, made on first use. */
const buffers = new WeakMap<object, AudioBuffer>();
function noiseBuffer(ctx: Tone.BaseContext): AudioBuffer {
  const key = ctx.rawContext as object;
  let buf = buffers.get(key);
  if (!buf) {
    buf = ctx.createBuffer(1, Math.round(ctx.sampleRate * NOISE_SECONDS), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    buffers.set(key, buf);
  }
  return buf;
}

function applyEvents(param: AudioParam, events: readonly ParamEvent[]): void {
  for (const ev of events) {
    if (ev.kind === "set") param.setValueAtTime(ev.value, ev.time);
    else if (ev.kind === "linear") param.linearRampToValueAtTime(ev.value, ev.time);
    else param.setTargetAtTime(ev.value, ev.time, ev.timeConstant);
  }
}

/** Noise hits (Tone.NoiseSynth), any number at once. */
export class LightNoiseSynth {
  readonly output: Tone.Volume;
  readonly volume: Tone.Param<"decibels">;
  readonly envelope: EnvelopeShape;
  private live: LiveHit[] = [];
  private disposed = false;

  constructor(opts: LightNoiseOptions = {}) {
    this.output = new Tone.Volume(opts.volume ?? 0);
    this.volume = this.output.volume;
    this.envelope = { ...NOISE_ENVELOPE, ...opts.envelope };
  }

  connect(dest: Tone.InputNode): this {
    this.output.connect(dest);
    return this;
  }

  /** One hit for `duration` s at `time` (Tone's clock), peaking at `velocity`.
   *  The first argument is ignored: it keeps the shape of a pitched voice so a
   *  track's note can play through it. A hit asked for in the past starts now. */
  triggerAttackRelease(_freq: number, duration: number, time?: number, velocity = 1): this {
    if (this.disposed) return this;
    const ctx = Tone.getContext();
    const start = Math.max(time ?? Tone.now(), ctx.currentTime);
    this.reap(ctx.currentTime);
    const plan = planNote(this.envelope, start, duration, velocity, 1 / ctx.sampleRate);
    const src = ctx.createBufferSource();
    const env = ctx.createGain();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    env.gain.value = 0;
    applyEvents(env.gain, plan.events);
    src.connect(env);
    Tone.connect(env, this.output);
    const hit: LiveHit = { src, env, stopAt: plan.stopAt };
    src.onended = () => this.release(hit);
    // A random start point, so back-to-back hits are not the same noise.
    src.start(start, Math.random() * NOISE_SECONDS * 0.9);
    src.stop(plan.stopAt);
    this.live.push(hit);
    return this;
  }

  private reap(now: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const h = this.live[i];
      if (h.stopAt + REAP_GRACE_S < now) this.release(h);
    }
  }

  private release(hit: LiveHit): void {
    const i = this.live.indexOf(hit);
    if (i >= 0) this.live.splice(i, 1);
    hit.src.onended = null;
    for (const node of [hit.src, hit.env]) {
      try {
        node.disconnect();
      } catch {
        /* already disconnected */
      }
    }
  }

  dispose(): this {
    this.disposed = true;
    for (const h of this.live.slice()) {
      try {
        h.src.stop();
      } catch {
        /* never started or already stopped */
      }
      this.release(h);
    }
    this.output.dispose();
    return this;
  }
}
