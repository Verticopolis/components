import type * as Tone from "tone";
import type { ProgramKind } from "./toneTracks";
import { musicProgram, type MusicStyle } from "./toneLobby";
import { createLobbyVoices, type LobbyVoices } from "./toneLobbyVoices";
import { LoopClock, loopingPart, trackVoice, type TrackVoices } from "./toneMusicPart";
import { midiToFreq } from "./toneScenes";

/**
 * The music's player inside {@link ToneAudioEngine}: which track plays
 * (`setProgram`), in which style (`setStyle`), the looping part that plays
 * it, and the crossfade between them. The engine builds the music chain and
 * hands it over with {@link MusicPlayer.attach}; the lobby band is built here,
 * and only once a game picks the lobby style.
 */

/** Seconds each side of a track swap: dip to silence, swap, swell back. */
const FADE = 0.8;

/** The engine's music chain, as the player needs it. */
export interface MusicChain {
  /** Level stage of the composed voices. */
  readonly musicGain: Tone.Gain;
  /** Level stage of the percussion, which skips the music's warm filters. */
  readonly percGain: Tone.Gain;
  /** The player-set music level the lobby band joins. */
  readonly musicBus: Tone.Gain;
  readonly voices: TrackVoices;
  /** The level the stages sit at, and swell back to after a swap. */
  readonly level: number;
}

export class MusicPlayer {
  /** Where the music is in its loop, and a beat handed over until it is heard. */
  readonly clock = new LoopClock();
  private chain: MusicChain | null = null;
  /** The looping player for the active track. Rebuilt on a swap. */
  private part: Tone.Part | null = null;
  private lobby: LobbyVoices | null = null;
  /** Pending swap during a crossfade, so a re-switch can cancel it. */
  private swapTimer: ReturnType<typeof setTimeout> | null = null;
  private program: ProgramKind = "game";
  private style: MusicStyle = "original";

  /** `silent`: whether notes should be skipped now. `swapped`: called when a
   *  crossfade has built the new track. */
  constructor(
    private readonly silent: () => boolean,
    private readonly swapped: () => void,
  ) {}

  /** True while a crossfade waits to swap the track. */
  get swapping(): boolean {
    return this.swapTimer !== null;
  }

  /** The chain is built: play the chosen track on it. */
  attach(chain: MusicChain): void {
    this.chain = chain;
    this.build(false);
  }

  /** Choose the track: `"splash"` on the start screen, `"game"` in the tower.
   *  Stored until the chain exists; live, it crossfades. A repeat is a no-op. */
  setProgram(program: ProgramKind): void {
    if (program === this.program) return;
    this.program = program;
    this.crossfade();
  }

  /** Choose how the tracks are played: as composed, or by the lobby band.
   *  Stored until the chain exists; live, it crossfades. A repeat is a no-op. */
  setStyle(style: MusicStyle): void {
    if (style === this.style) return;
    this.style = style;
    this.crossfade();
  }

  /** The level stages a crossfade rides. */
  private stages(): Tone.Gain[] {
    const c = this.chain;
    if (!c) return [];
    return this.lobby ? [c.musicGain, c.percGain, this.lobby.level] : [c.musicGain, c.percGain];
  }

  private crossfade(): void {
    if (!this.chain) return;
    for (const g of this.stages()) g.gain.rampTo(0, FADE);
    if (this.swapTimer !== null) clearTimeout(this.swapTimer);
    this.swapTimer = setTimeout(() => {
      this.swapTimer = null;
      this.build(true);
      this.swapped();
      const level = this.chain?.level ?? 0;
      for (const g of this.stages()) g.gain.rampTo(level, FADE);
    }, FADE * 1000);
  }

  /** Build (or rebuild) the looping part for the chosen track, clearing any
   *  prior part first so a swap never stacks two tracks. A band built during
   *  a crossfade starts silent and swells with the rest. */
  private build(fading: boolean): void {
    const c = this.chain;
    if (!c) return;
    // One guard: if construction throws, the part stays null and the crossfade still swells back.
    try {
      this.part?.stop();
      this.part?.dispose();
      this.part = null;
      this.clock.built(0);
      if (this.style === "lobby" && !this.lobby) this.lobby = createLobbyVoices(c.musicBus, fading ? 0 : c.level);
      const voices: TrackVoices = { ...c.voices, lobby: this.lobby };
      const prog = musicProgram(this.program, this.style);
      this.part = loopingPart(prog, (time, ev) => {
        try {
          if (this.silent()) return; // a stray Tone error must not stop the Transport
          trackVoice(ev.voice, voices)?.triggerAttackRelease(midiToFreq(ev.midi), ev.dur, time, ev.vel);
        } catch {
          /* skip this note */
        }
      });
      this.clock.built(prog.loopEnd);
    } catch {
      /* rebuild failed; leave the part null so a later switch can retry */
    }
  }

  /** Stop the track and let the chain go (the engine disposes its own nodes). */
  dispose(): void {
    if (this.swapTimer !== null) clearTimeout(this.swapTimer);
    this.swapTimer = null;
    for (const step of [() => this.part?.stop(), () => this.part?.dispose(), () => this.lobby?.dispose()]) {
      try {
        step();
      } catch {
        /* already stopped or disposed */
      }
    }
    this.part = null;
    this.lobby = null;
    this.chain = null;
    this.clock.built(0);
  }
}
