import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import * as ex from "excalibur";
import { skylineCity, windowGrid } from "../skylineCity";
import { buildSkyline } from "./towerSkyline";
import { SkylineLayer, type LayerPiece } from "./skylineLayer";
import type { TowerEngine } from "./TowerEngine";

/**
 * The skyline against a stub engine: every piece drawn once, by a few layer
 * actors (one per plane and stretch of city, and the clock that fades the
 * night ones), and the night layers following the street lamps. Pixels stay
 * the visual tier's job.
 */

const SEED = 4400;

// happy-dom canvases have no 2d context; a permissive stand-in absorbs what
// the window textures and excalibur's rasters ask of one.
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

function fakeEngine(
  minuteOfDay: number,
  graphicsContext?: unknown,
): { eng: TowerEngine; added: ex.Actor[]; clock: { minuteOfDay: number } } {
  const added: ex.Actor[] = [];
  const clock = { minuteOfDay };
  const engine = { add: (a: ex.Actor) => void added.push(a), graphicsContext };
  const eng = { engine, sim: { clock } } as unknown as TowerEngine;
  return { eng, added, clock };
}

/** Fires the clock actor's preupdate, as the engine does each frame. */
const tick = (actors: ex.Actor[]): void => {
  actors[actors.length - 1].events.emit("preupdate", {} as never);
};

/** The layer actors (every actor but the clock) and their pieces. */
const layers = (actors: ex.Actor[]): ex.Actor[] => actors.slice(0, -1);
const piecesOf = (a: ex.Actor): readonly LayerPiece[] => (a.graphics.current as SkylineLayer).pieces;
const allPieces = (actors: ex.Actor[]): LayerPiece[] => layers(actors).flatMap(piecesOf);
/** The layers the street lamps hide by day. */
function nightLayers(actors: ex.Actor[], clock: { minuteOfDay: number }): ex.Actor[] {
  clock.minuteOfDay = 12 * 60;
  tick(actors);
  return layers(actors).filter((a) => !a.graphics.isVisible);
}

describe("towerSkyline", () => {
  it("draws every body, roof, window grid and beacon once, from a few layer actors and a clock", () => {
    const city = skylineCity(SEED);
    const grids = city.pieces.filter((p) => windowGrid(p));
    const near = grids.filter((p) => p.depth === 2).length;
    const far = grids.length - near;
    expect(near).toBeGreaterThan(0);
    expect(far).toBeGreaterThan(0);
    expect(city.beacons.length).toBeGreaterThan(0);
    const { eng, added } = fakeEngine(600);
    const actors = buildSkyline(eng, SEED);
    expect(actors).toEqual(added);
    const drawn = city.pieces.length + 2 * near + far + city.beacons.length;
    expect(allPieces(actors).length).toBe(drawn);
    // A handful of actors, however many pieces the city has.
    expect(actors.length).toBeLessThan(drawn / 5);
  });

  it("keeps every piece inside its layer's bounds, so a layer off screen is culled whole", () => {
    const { eng } = fakeEngine(600);
    for (const a of layers(buildSkyline(eng, SEED))) {
      const layer = a.graphics.current as SkylineLayer;
      expect(Number.isInteger(a.pos.x) && Number.isInteger(a.pos.y)).toBe(true);
      for (const p of layer.pieces) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.x + p.graphic.width * p.sx).toBeLessThanOrEqual(layer.width + 1e-9);
        expect(p.y + p.graphic.height * p.sy).toBeLessThanOrEqual(layer.height + 1e-9);
      }
    }
  });

  it("has every window texture ready before the first draw", async () => {
    const { eng } = fakeEngine(600);
    const sprites = allPieces(buildSkyline(eng, SEED))
      .map((p) => p.graphic)
      .filter((g): g is ex.Sprite => g instanceof ex.Sprite);
    expect(sprites.length).toBeGreaterThan(0);
    const ready = new Set<ex.Sprite>();
    for (const s of sprites) void s.image.ready.then(() => ready.add(s));
    // Two microtask turns and no more: no decode, timer or frame in between.
    await Promise.resolve();
    await Promise.resolve();
    expect(ready.size).toBe(sprites.length);
    for (const s of sprites) {
      expect(s.image.width).toBeGreaterThan(0);
      expect(s.image.width).toBe(s.image.image.width);
      expect(s.image.height).toBe(s.image.image.height);
    }
  });

  it("draws no windows on the Canvas 2D fallback, which cannot repeat them", () => {
    const city = skylineCity(SEED);
    const canvas2d = Object.create(ex.ExcaliburGraphicsContext2DCanvas.prototype) as unknown;
    const { eng } = fakeEngine(600, canvas2d);
    const pieces = allPieces(buildSkyline(eng, SEED));
    expect(pieces.length).toBe(city.pieces.length + city.beacons.length);
    expect(pieces.some((p) => p.graphic instanceof ex.Sprite)).toBe(false);
  });

  it("shows the lit windows and beacons only while the street lamps are on", () => {
    const city = skylineCity(SEED);
    const grids = city.pieces.filter((p) => windowGrid(p)).length;
    const { eng, clock } = fakeEngine(12 * 60);
    const actors = buildSkyline(eng, SEED);
    const night = nightLayers(actors, clock);
    // Every grid has one lit sprite, and every beacon fades with them.
    expect(night.flatMap(piecesOf).length).toBe(grids + city.beacons.length);
    // Lit grids sit 0.35 above their band's plane, beacons 0.25.
    for (const a of night) expect([0.25, 0.35]).toContain(+(a.z - Math.floor(a.z)).toFixed(6));
    clock.minuteOfDay = 22 * 60;
    tick(actors);
    for (const a of layers(actors)) expect(a.graphics.isVisible).toBe(true);
    // A tick at the same lamp level writes nothing.
    for (const a of night) a.graphics.isVisible = false;
    tick(actors);
    for (const a of night) expect(a.graphics.isVisible).toBe(false);
  });

  it("fades the night layers with the street lamps, and never the buildings", () => {
    const { eng, clock } = fakeEngine(12 * 60);
    const actors = buildSkyline(eng, SEED);
    const night = nightLayers(actors, clock);
    const day = layers(actors).filter((a) => !night.includes(a));
    expect(day.length).toBeGreaterThan(0);
    for (const a of night) expect(a.graphics.opacity).toBe(0);
    clock.minuteOfDay = 22 * 60;
    tick(actors);
    for (const a of night) expect(a.graphics.opacity).toBe(1);
    clock.minuteOfDay = 19 * 60;
    tick(actors);
    for (const a of night) expect(a.graphics.opacity).toBeCloseTo(0.5);
    for (const a of day) expect(a.graphics.opacity).toBe(1);
  });
});
