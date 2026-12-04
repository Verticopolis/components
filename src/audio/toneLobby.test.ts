import { describe, it, expect } from "vitest";
import { lobbyProgram, musicProgram } from "./toneLobby";
import { gameProgram, programFor, splashProgram, type Program } from "./toneTracks";

/**
 * toneLobby arranges the two composed tracks for the lobby band. These tests
 * pin what the engine and the owner rely on: the band plays only its own
 * voices, inside the loop; the tunes are the original hums note for note
 * (the splash at its own pitch, the bed an octave up) and the bed's rim is the
 * owner's tap groove; the splash keeps its loop length so a handed-over beat
 * lands in place; and the original style is the composed track untouched.
 */

const BAND = ["keys", "vibes", "upright", "brush", "rim"];
const BED_STRETCH = 76 / 84;

function assertWellFormed(p: Program): void {
  expect(p.loopEnd).toBeGreaterThan(0);
  for (const e of p.events) {
    expect(BAND).toContain(e.voice);
    expect(Number.isFinite(e.midi)).toBe(true);
    expect(e.dur).toBeGreaterThan(0);
    expect(e.vel).toBeGreaterThan(0);
    expect(e.vel).toBeLessThanOrEqual(1);
    expect(e.t).toBeGreaterThanOrEqual(0);
    expect(e.t).toBeLessThan(p.loopEnd);
  }
}

const byTime = (p: Program, voice: string) => p.events.filter((e) => e.voice === voice).sort((a, b) => a.t - b.t);

describe("toneLobby", () => {
  it("the splash arrangement plays the theme's tune on vibes and keeps its loop length", () => {
    const lobby = lobbyProgram("splash");
    const original = splashProgram();
    assertWellFormed(lobby);
    expect(lobby.loopEnd).toBe(original.loopEnd);
    expect(byTime(lobby, "vibes").map((e) => e.midi)).toEqual(byTime(original, "hook").map((e) => e.midi));
    // The band is under every one of the ten bars: eight brushes a bar.
    expect(byTime(lobby, "brush")).toHaveLength(10 * 8);
  });

  it("the in-game arrangement plays both chapters' hums an octave up, the bed's bars a little quicker", () => {
    const lobby = lobbyProgram("game");
    const original = gameProgram();
    assertWellFormed(lobby);
    expect(lobby.loopEnd).toBeCloseTo(original.loopEnd * BED_STRETCH, 9);
    const vibes = byTime(lobby, "vibes");
    const hook = byTime(original, "hook");
    expect(vibes.map((e) => e.midi)).toEqual(hook.map((e) => e.midi + 12));
    vibes.forEach((e, i) => expect(e.t).toBeCloseTo(hook[i].t * BED_STRETCH, 1));
    // The rim is the owner's tap groove, hit for hit.
    const taps = byTime(original, "tap");
    const rims = byTime(lobby, "rim");
    expect(rims).toHaveLength(taps.length);
    rims.forEach((e, i) => expect(e.t).toBeCloseTo(taps[i].t * BED_STRETCH, 9));
  });

  it("the bass walks each bar from its chord's root, under the bed's own bar roots", () => {
    const lobby = lobbyProgram("game");
    const barLen = lobby.loopEnd / 32;
    const downbeats = byTime(lobby, "upright").filter((e) => Math.abs(e.t / barLen - Math.round(e.t / barLen)) < 1e-9);
    expect(downbeats).toHaveLength(32);
    const bed = gameProgram();
    const bedBar = bed.loopEnd / 32;
    const bedRoots = byTime(bed, "bass")
      .filter((e) => Math.abs(e.t / bedBar - Math.round(e.t / bedBar)) < 1e-9)
      .map((e) => e.midi % 12);
    expect(downbeats.map((e) => e.midi % 12)).toEqual(bedRoots);
  });

  it("the original style is the composed track untouched", () => {
    for (const kind of ["splash", "game"] as const) expect(musicProgram(kind, "original")).toEqual(programFor(kind));
    for (const kind of ["splash", "game"] as const) expect(musicProgram(kind, "lobby")).toEqual(lobbyProgram(kind));
  });
});
