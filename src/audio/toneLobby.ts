import { gameProgram, programFor, splashProgram, type Program, type ProgramKind, type TrackEvent } from "./toneTracks";

/**
 * The "lobby" music style: the game's own two tracks arranged as elevator
 * music, played by the lobby band (`./toneLobbyVoices.ts`). The tunes are the
 * owner's hums, read straight from the original programs so the two styles
 * can never drift apart; only the band around them is new: electric piano
 * comping in close jazz voicings, a bossa bass, brushes on every eighth, and
 * a rim (the owner's own tap groove under the in-game bed).
 *
 * - The splash arrangement keeps the theme's tempo and length (96 BPM, ten
 *   bars), so a beat handed over from the original theme lands in place.
 * - The in-game arrangement plays "Two Chapters" bar for bar, both chapters
 *   and both seams, a little quicker (84 BPM instead of 76) so it swings.
 */

/** Chord voicings: the bass root and the electric piano's notes above it. */
const VOICINGS: Record<string, readonly [number, readonly number[]]> = {
  Dm: [50, [53, 57, 60, 64]], // Dm9
  DmLow: [38, [53, 57, 60, 64]],
  C: [48, [52, 55, 59, 62]], // Cmaj9
  G: [43, [59, 62, 65, 69]], // G9
  F: [41, [57, 60, 64, 67]], // Fmaj9
  F9: [41, [57, 60, 63, 67]],
  Am: [45, [55, 60, 64, 67]], // Am7
  Gm: [43, [58, 62, 65, 69]], // Gm9
  Cm: [48, [58, 62, 63, 67]], // Cm9
  Bb: [46, [57, 60, 62, 65]], // Bbmaj9
  Eb: [39, [55, 58, 62, 65]], // Ebmaj9
};

/** One bar's chord, or two half-bar chords. */
type Bar = string | readonly [string, string];

/** The splash theme's chords, one per bar (as in toneTracks). */
const SPLASH_BARS: readonly Bar[] = ["Dm", "C", "G", "F", "Dm", "C", "Am", "F", "Dm", "DmLow"];
/** "Two Chapters" bar by bar: chapter one, the F seam, chapter two, and the
 *  F-to-Bb walk back to the top (as in toneTracks). */
const BED_BARS: readonly Bar[] = [
  ...["Gm", "Cm", "Gm", "Cm", "Bb", "Cm", "Gm", "Cm", "Gm", "Gm"],
  ...["Gm", "Eb", "Cm", "Bb", "Cm", "F9", "Cm", "Cm", "Cm", "Cm"],
  "F",
  ...["Dm", "Dm", "Dm", "G", "C", "Dm", "Dm", "F", "Dm", "Dm"],
  ["F9", "Bb"],
];

const SPLASH_BPM = 96;
const BED_BPM = 76;
const LOBBY_BED_BPM = 84;

/** Electric piano comping inside a bar, [beat, beats long, velocity]; two
 *  patterns that alternate bar to bar, and one for a half bar. */
const COMP_A: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1.4, 0.55],
  [1.5, 0.9, 0.4],
  [3.0, 0.9, 0.45],
];
const COMP_B: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1.0, 0.5],
  [1.5, 0.9, 0.38],
  [2.5, 0.9, 0.42],
  [3.5, 0.4, 0.32],
];
const COMP_HALF: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1.4, 0.5],
  [1.5, 0.45, 0.38],
];

/** The band under a run of bars: piano, bossa bass (root, fifth on the
 *  and of two, fifth on three, root on the and of four) and brushes. */
function band(bars: readonly Bar[], beat: number): TrackEvent[] {
  const events: TrackEvent[] = [];
  bars.forEach((bar, b) => {
    const t0 = b * 4 * beat;
    const fullBar = b % 2 ? COMP_B : COMP_A;
    const halves: Array<readonly [string, number, boolean]> =
      typeof bar === "string"
        ? [[bar, 0, false]]
        : [
            [bar[0], 0, true],
            [bar[1], 2, true],
          ];
    for (const [name, off, half] of halves) {
      const [root, upper] = VOICINGS[name];
      const comp = half ? COMP_HALF : fullBar;
      for (const [pos, dur, vel] of comp)
        for (const midi of upper)
          events.push({ t: t0 + (off + pos) * beat, midi, dur: dur * beat, vel, voice: "keys" });
      const walk: ReadonlyArray<readonly [number, number]> = half
        ? [
            [0, root],
            [1.5, root + 7],
          ]
        : [
            [0, root],
            [1.5, root + 7],
            [2, root + 7],
            [3.5, root],
          ];
      for (const [pos, midi] of walk)
        events.push({
          t: t0 + (off + pos) * beat,
          midi,
          dur: 0.9 * beat,
          vel: pos % 1 === 0 ? 0.8 : 0.6,
          voice: "upright",
        });
    }
    for (let e = 0; e < 8; e++)
      events.push({ t: t0 + e * (beat / 2), midi: 0, dur: 0.12, vel: e % 2 === 0 ? 0.7 : 0.45, voice: "brush" });
  });
  return events;
}

/** A tune note on the vibes, a touch behind the beat as a player would. */
const LAY_BACK_S = 0.012;

/** SPLASH, lobby style: the theme's hook on vibes over the band, a rim on two and four. */
function lobbySplash(): Program {
  const beat = 60 / SPLASH_BPM;
  const original = splashProgram();
  const events = band(SPLASH_BARS, beat);
  for (let b = 0; b < SPLASH_BARS.length; b++)
    for (const pos of [1, 3]) events.push({ t: (b * 4 + pos) * beat, midi: 0, dur: 0.03, vel: 0.5, voice: "rim" });
  for (const e of original.events)
    if (e.voice === "hook")
      events.push({
        t: e.t + LAY_BACK_S,
        midi: e.midi,
        dur: Math.max(e.dur, 0.35),
        vel: Math.min(0.9, e.vel + 0.1),
        voice: "vibes",
      });
  return { events, loopEnd: original.loopEnd };
}

/** IN-GAME, lobby style: both chapters' hums on vibes an octave up, the tap
 *  groove on the rim, the band under every bar. */
function lobbyBed(): Program {
  const beat = 60 / LOBBY_BED_BPM;
  const stretch = BED_BPM / LOBBY_BED_BPM;
  const events = band(BED_BARS, beat);
  for (const e of gameProgram().events) {
    if (e.voice === "hook")
      events.push({
        t: e.t * stretch + LAY_BACK_S,
        midi: e.midi + 12,
        dur: Math.max(e.dur * stretch, 0.35),
        // the bed's melody is mixed under the crowd; lift it back to a lead
        vel: Math.min(0.9, 0.42 + (e.vel / 0.8) * 0.6),
        voice: "vibes",
      });
    else if (e.voice === "tap")
      events.push({ t: e.t * stretch, midi: 0, dur: 0.03, vel: Math.min(1, 0.35 + e.vel * 1.4), voice: "rim" });
  }
  return { events, loopEnd: BED_BARS.length * 4 * beat };
}

/** The lobby arrangement of a track. */
export function lobbyProgram(kind: ProgramKind): Program {
  return kind === "splash" ? lobbySplash() : lobbyBed();
}

/** How the game's music is played: as composed ("original") or by the lobby band. */
export type MusicStyle = "original" | "lobby";

/** The track to play for a screen in a style. */
export function musicProgram(kind: ProgramKind, style: MusicStyle): Program {
  return style === "lobby" ? lobbyProgram(kind) : programFor(kind);
}
