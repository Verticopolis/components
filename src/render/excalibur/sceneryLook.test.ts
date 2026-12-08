import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as ex from "excalibur";
import { beginFrame } from "./towerFrame";
import { makeSky } from "./towerScene";
import { setSceneryLook } from "../sceneryLook";
import { cloudFill, skyColor } from "../sprites/sky";
import type { TowerEngine } from "./TowerEngine";

/**
 * A game's scenery look reaches the sky and the clouds, and with none
 * registered both keep their own colors. The city's buildings are in
 * towerSkyline.test.ts.
 */

vi.mock("./towerOverlay", async (orig) => ({
  ...(await orig<typeof import("./towerOverlay")>()),
  syncEventFx: vi.fn(),
}));
vi.mock("./towerSyncSchedule", () => ({ displayLit: () => false, drainSceneSync: vi.fn() }));

// happy-dom canvases have no 2d context; a permissive stand-in lets the sky
// layer build its raster.
beforeAll(() => {
  const real = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
    if (tag !== "canvas") return real(tag);
    const absorb = <T extends object>(t: T): T =>
      new Proxy(t, {
        get: (o, p) => {
          if (p in o) return (o as Record<string | symbol, unknown>)[p];
          // Not a thenable: a promise resolved with the canvas must settle.
          return p === "then" ? undefined : () => undefined;
        },
        set: (o, p, v) => (((o as Record<string | symbol, unknown>)[p] = v), true),
      });
    const ctx = absorb({});
    return absorb({ width: 0, height: 0, getContext: () => ctx }) as unknown as HTMLCanvasElement;
  }) as typeof document.createElement);
});

afterAll(() => {
  vi.restoreAllMocks();
});

afterEach(() => setSceneryLook(null));

function frameEngine(hour: number): TowerEngine {
  return {
    sim: { clock: { hour }, crowd: { queueView: () => ({}) } },
    d: {},
    paused: true,
    reducedMotion: false,
    animClock: 0,
    craneGfx: null,
    engine: { backgroundColor: null },
  } as unknown as TowerEngine;
}

const background = (engine: TowerEngine): string => engine.engine.backgroundColor.toHex();

/** The fills the sky layer sets as it draws, for `weather` at noon. */
function skyFills(weather: string): string[] {
  const added: ex.Entity[] = [];
  const engine = {
    viewWidth: 320,
    viewHeight: 200,
    santaStart: null,
    d: { anim: 0 },
    sim: { weather, clock: { hour: 12, minute: 0 } },
    engine: { add: (a: ex.Entity) => void added.push(a) },
  } as unknown as TowerEngine;
  makeSky(engine);
  const fills: string[] = [];
  const ctx = new Proxy({} as Record<string | symbol, unknown>, {
    get: (o, p) => (p in o ? o[p] : () => ({ addColorStop: () => undefined })),
    set: (o, p, v) => {
      if (p === "fillStyle") fills.push(String(v));
      o[p] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  engine.skyCanvas.execute(ctx);
  return fills;
}

describe("scenery look", () => {
  it("paints the sky its own color for the hour without a look", () => {
    const engine = frameEngine(15);
    beginFrame(engine, 16);
    expect(background(engine)).toBe(ex.Color.fromHex(skyColor(15)).toHex());
  });

  it("paints the sky from the look's color for the hour", () => {
    const sky = vi.fn(() => "#123456");
    setSceneryLook({ sky });
    const engine = frameEngine(15);
    beginFrame(engine, 16);
    expect(sky).toHaveBeenCalledWith(15);
    expect(background(engine)).toBe(ex.Color.fromHex("#123456").toHex());
  });

  it("keeps the sky's own color when the look draws only buildings", () => {
    setSceneryLook({ building: () => undefined });
    const engine = frameEngine(15);
    beginFrame(engine, 16);
    expect(background(engine)).toBe(ex.Color.fromHex(skyColor(15)).toHex());
  });

  it("fills the clouds from the look for the weather, or their own fill without one", () => {
    expect(skyFills("rain")).toContain(cloudFill("rain"));
    const cloud = vi.fn((w: string) => (w === "rain" ? "rgb(1, 2, 3)" : "rgb(4, 5, 6)"));
    setSceneryLook({ cloud });
    const fills = skyFills("rain");
    expect(cloud).toHaveBeenCalledWith("rain");
    expect(fills).toContain("rgb(1, 2, 3)");
    expect(fills).not.toContain(cloudFill("rain"));
    // A clear day has no clouds to fill.
    cloud.mockClear();
    skyFills("clear");
    expect(cloud).not.toHaveBeenCalled();
  });
});
