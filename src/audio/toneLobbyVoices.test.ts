import { describe, it, expect, beforeEach, vi } from "vitest";

/**
 * The lobby band, built on the recording Tone mock: each pitched note fans
 * out to its sine partials, the noise voices hit, the band joins the bus at
 * the level asked for, and dispose lets every node go.
 */

vi.mock("tone", async () => (await import("./toneRecordingMock")).toneMock());
vi.mock("./lightSynth", async () => (await import("./toneRecordingMock")).lightSynthMock());
vi.mock("./lightNoise", async () => (await import("./toneRecordingMock")).lightNoiseMock());

import * as Tone from "tone";
import { graph, node, type NodeRec } from "./toneRecordingMock";
import { createLobbyVoices } from "./toneLobbyVoices";

const recOf = (n: unknown): NodeRec => (n as { __rec: NodeRec }).__rec;
const kinds = (k: string) => graph.nodes.filter((n) => n.kind === k);

beforeEach(() => {
  graph.nodes.length = 0;
});

describe("createLobbyVoices", () => {
  it("joins the bus at the level asked for", () => {
    const bus = node("Bus") as Tone.Gain;
    const band = createLobbyVoices(bus, 0.8);
    expect(recOf(band.level).args).toEqual([0.8]);
    expect(recOf(band.level).connects).toContain(recOf(bus));
  });

  it("plays an electric piano note as its body and two bell partials", () => {
    const band = createLobbyVoices(node("Bus") as Tone.Gain, 0.8);
    const polys = kinds("LightPolySynth");
    band.keys.triggerAttackRelease(440, 1, 2, 0.5);
    const played = polys.flatMap((p) => p.triggers);
    expect(played.map((t) => t[0])).toEqual([440, 880, 1760]);
    expect(played.map((t) => t[2])).toEqual([2, 2, 2]);
    expect(played[0][3]).toBe(0.5);
    for (const t of played.slice(1)) expect(t[3] as number).toBeLessThan(0.5);
  });

  it("plays a vibes note as two sines a hair apart and a quiet octave", () => {
    const band = createLobbyVoices(node("Bus") as Tone.Gain, 0.8);
    const polys = kinds("LightPolySynth");
    band.vibes.triggerAttackRelease(500, 1, 0, 0.6);
    const freqs = polys.flatMap((p) => p.triggers).map((t) => t[0] as number);
    expect(freqs).toHaveLength(3);
    expect(freqs[0]).toBeGreaterThan(500);
    expect(freqs[1]).toBeLessThan(500);
    expect(Math.abs(freqs[0] - 500)).toBeLessThan(2);
    expect(freqs[2]).toBe(1000);
  });

  it("hits the brush and rim on their own noise voices, and dispose lets every node go", () => {
    const band = createLobbyVoices(node("Bus") as Tone.Gain, 0.8);
    const [brush, rim] = kinds("LightNoiseSynth");
    band.brush.triggerAttackRelease(0, 0.12, 0, 0.7);
    band.rim.triggerAttackRelease(0, 0.03, 0, 0.5);
    expect(brush.triggers).toHaveLength(1);
    expect(rim.triggers).toHaveLength(1);
    band.dispose();
    for (const k of ["LightPolySynth", "LightMonoSynth", "LightNoiseSynth", "Filter"])
      for (const n of kinds(k)) expect(n.disposed, k).toBe(true);
    expect(recOf(band.level).disposed).toBe(true);
  });
});
