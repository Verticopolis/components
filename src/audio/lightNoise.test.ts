import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * The light noise voice drives Web Audio through Tone's context, like the
 * light synths. These tests stand in for the context with spies and check a
 * hit: one looping buffer source into one envelope gain on the planned
 * curve, a shared noise buffer, the stop, and the nodes let go.
 */

interface FakeParam {
  value: number;
  calls: Array<[string, ...number[]]>;
  setValueAtTime(...a: number[]): FakeParam;
  linearRampToValueAtTime(...a: number[]): FakeParam;
  setTargetAtTime(...a: number[]): FakeParam;
}
function param(): FakeParam {
  const p = { value: 0, calls: [] } as unknown as FakeParam;
  for (const name of ["setValueAtTime", "linearRampToValueAtTime", "setTargetAtTime"] as const)
    p[name] = (...a: number[]) => (p.calls.push([name, ...a]), p);
  return p;
}
interface FakeSource {
  buffer: unknown;
  loop: boolean;
  onended: (() => void) | null;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
}
interface FakeGain {
  gain: FakeParam;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}

const ctx = {
  currentTime: 0,
  sampleRate: 1000,
  rawContext: {},
  sources: [] as FakeSource[],
  gains: [] as FakeGain[],
  createBuffer: vi.fn((_ch: number, length: number) => {
    const data = new Float32Array(length);
    return { getChannelData: () => data, data };
  }),
  createBufferSource: vi.fn((): FakeSource => {
    const s: FakeSource = {
      buffer: null,
      loop: false,
      onended: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    ctx.sources.push(s);
    return s;
  }),
  createGain: vi.fn((): FakeGain => {
    const g: FakeGain = { gain: param(), connect: vi.fn(), disconnect: vi.fn() };
    ctx.gains.push(g);
    return g;
  }),
};
const toneConnect = vi.fn();
const volumes: Array<{
  volume: { value: number };
  connect: ReturnType<typeof vi.fn>;
  dispose: ReturnType<typeof vi.fn>;
}> = [];

vi.mock("tone", () => ({
  getContext: () => ctx,
  now: () => ctx.currentTime + 0.1,
  connect: (...a: unknown[]) => toneConnect(...a),
  Volume: function (db: number) {
    const v = { volume: { value: db }, connect: vi.fn(), dispose: vi.fn() };
    volumes.push(v);
    return v;
  },
}));

import { LightNoiseSynth } from "./lightNoise";
import { planNote } from "./lightEnvelope";

const ENV = { attack: 0.02, decay: 0.16, sustain: 0, release: 0.08 };

beforeEach(() => {
  ctx.currentTime = 0;
  ctx.sources.length = 0;
  ctx.gains.length = 0;
  volumes.length = 0;
  toneConnect.mockClear();
});

describe("LightNoiseSynth", () => {
  it("plays a hit as one looping noise source into one envelope gain, on the planned curve", () => {
    const v = new LightNoiseSynth({ envelope: ENV, volume: -27 });
    v.triggerAttackRelease(0, 0.12, 2, 0.7);
    expect(ctx.sources).toHaveLength(1);
    expect(ctx.gains).toHaveLength(1);
    const [src] = ctx.sources;
    const [env] = ctx.gains;
    expect(src.loop).toBe(true);
    expect(src.connect).toHaveBeenCalledWith(env);
    expect(toneConnect).toHaveBeenCalledWith(env, volumes[0]);
    const plan = planNote({ ...ENV, attackCurve: "linear" }, 2, 0.12, 0.7, 1 / 1000);
    const expected = plan.events.map((e) => {
      if (e.kind === "set") return ["setValueAtTime", e.value, e.time];
      if (e.kind === "linear") return ["linearRampToValueAtTime", e.value, e.time];
      return ["setTargetAtTime", e.value, e.time, e.timeConstant];
    });
    expect(env.gain.calls).toEqual(expected);
    expect(src.start.mock.calls[0][0]).toBe(2);
    const offset = src.start.mock.calls[0][1] as number;
    expect(offset).toBeGreaterThanOrEqual(0);
    expect(offset).toBeLessThan(1);
    expect(src.stop).toHaveBeenCalledWith(plan.stopAt);
    expect(v.volume.value).toBe(-27);
  });

  it("makes one second of white noise per context and shares it between hits and voices", () => {
    ctx.createBuffer.mockClear();
    const a = new LightNoiseSynth();
    const b = new LightNoiseSynth();
    a.triggerAttackRelease(0, 0.1, 0);
    b.triggerAttackRelease(0, 0.1, 0);
    a.triggerAttackRelease(0, 0.1, 0.5);
    // The buffer may have been made by an earlier test on this context; never again here.
    expect(ctx.createBuffer.mock.calls.length).toBeLessThanOrEqual(1);
    const bufs = new Set(ctx.sources.map((s) => s.buffer));
    expect(bufs.size).toBe(1);
    const data = (ctx.sources[0].buffer as { data: Float32Array }).data;
    expect(data).toHaveLength(1000);
    expect(data.some((x) => x !== 0)).toBe(true);
    for (const x of data) expect(Math.abs(x)).toBeLessThanOrEqual(1);
  });

  it("starts a hit asked for in the past now, and lets its nodes go when it ends", () => {
    ctx.currentTime = 5;
    const v = new LightNoiseSynth({ envelope: ENV });
    v.triggerAttackRelease(0, 0.03, 1, 0.5);
    const [src] = ctx.sources;
    const [env] = ctx.gains;
    expect(src.start.mock.calls[0][0]).toBe(5);
    src.onended?.();
    expect(src.disconnect).toHaveBeenCalled();
    expect(env.disconnect).toHaveBeenCalled();
    expect(src.onended).toBeNull();
  });

  it("lets go of a hit whose end was never reported, once it is well past its stop", () => {
    const v = new LightNoiseSynth({ envelope: ENV });
    v.triggerAttackRelease(0, 0.03, 0);
    const [first] = ctx.sources;
    const [firstEnv] = ctx.gains;
    const stopAt = first.stop.mock.calls[0][0] as number;
    ctx.currentTime = stopAt + 0.4; // inside the grace: kept
    v.triggerAttackRelease(0, 0.03, ctx.currentTime);
    expect(first.disconnect).not.toHaveBeenCalled();
    ctx.currentTime = stopAt + 0.6; // past the grace, onended never fired: reaped
    v.triggerAttackRelease(0, 0.03, ctx.currentTime);
    expect(first.disconnect).toHaveBeenCalled();
    expect(firstEnv.disconnect).toHaveBeenCalled();
  });

  it("dispose stops what is sounding, releases the output and plays nothing after", () => {
    const v = new LightNoiseSynth({ envelope: ENV });
    v.triggerAttackRelease(0, 0.5, 0);
    v.dispose();
    expect(ctx.sources[0].stop).toHaveBeenCalledTimes(2); // its planned stop, then the dispose
    expect(ctx.sources[0].disconnect).toHaveBeenCalled();
    expect(volumes[0].dispose).toHaveBeenCalled();
    v.triggerAttackRelease(0, 0.5, 1);
    expect(ctx.sources).toHaveLength(1);
  });
});
