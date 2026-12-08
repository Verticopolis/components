import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from "vitest";
import * as ex from "excalibur";
import { skylineCity, windowGrid } from "../skylineCity";
import { buildSkyline } from "./towerSkyline";
import { SkylineLayer, type LayerPiece } from "./skylineLayer";
import type { TowerEngine } from "./TowerEngine";
import { Z } from "../depthPlanes";
import { setSceneryLook, type CityBuilding } from "../sceneryLook";
import { FLOOR, TILE } from "../scale";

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

/** A WebGL context whose renderer has the name `renderer`. */
function webgl(renderer: string): unknown {
  const context = Object.create(ex.ExcaliburGraphicsContextWebGL.prototype) as { __gl: unknown };
  context.__gl = { RENDERER: 0x1f01, getExtension: () => null, getParameter: () => renderer };
  return context;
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

  it("draws no windows and no haze band on the Canvas 2D fallback", () => {
    const city = skylineCity(SEED);
    const canvas2d = Object.create(ex.ExcaliburGraphicsContext2DCanvas.prototype) as unknown;
    const { eng } = fakeEngine(600, canvas2d);
    const pieces = allPieces(buildSkyline(eng, SEED));
    const kept = city.pieces.filter((p) => p.depth !== 0).length + city.beacons.filter((b) => b.depth !== 0).length;
    expect(pieces.length).toBe(kept);
    expect(pieces.some((p) => p.graphic instanceof ex.Sprite)).toBe(false);
  });

  it("draws a plainer city on software WebGL: no haze band and no windows", () => {
    const city = skylineCity(SEED);
    const { eng, added } = fakeEngine(600, webgl("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))"));
    const pieces = allPieces(buildSkyline(eng, SEED));
    const kept = city.pieces.filter((p) => p.depth !== 0).length + city.beacons.filter((b) => b.depth !== 0).length;
    expect(pieces.length).toBe(kept);
    expect(pieces.some((p) => p.graphic instanceof ex.Sprite)).toBe(false);
    expect(Math.min(...added.map((a) => a.z))).toBeGreaterThan(Z.skylineFar - 1);
    // A graphics card gets the whole city.
    const { eng: gpu } = fakeEngine(600, webgl("ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)"));
    expect(allPieces(buildSkyline(gpu, SEED)).some((p) => p.graphic instanceof ex.Sprite)).toBe(true);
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

  describe("with a game's scenery look", () => {
    afterEach(() => setSceneryLook(null));

    /** A picture the size of `w` by `h` pixels. */
    const picture = (w: number, h: number): HTMLCanvasElement => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };

    it("draws the look's buildings on each body's base, with no roofs, windows or beacons of the city's own", () => {
      const city = skylineCity(SEED);
      const bodies = city.pieces.filter((p) => p.body);
      // The near bodies get a day and a night picture, the rest stay plain.
      const pics = new Map<(typeof bodies)[number], CityBuilding>();
      const building = vi.fn((p: (typeof bodies)[number]) => {
        if (p.depth !== 2) return undefined;
        const w = p.w * TILE;
        const pic = { day: picture(w, p.hFloors * FLOOR + 6), night: picture(w, p.hFloors * FLOOR + 6) };
        pics.set(p, pic);
        return pic;
      });
      setSceneryLook({ building });
      const { eng, clock } = fakeEngine(12 * 60);
      const actors = buildSkyline(eng, SEED);
      expect(building).toHaveBeenCalledTimes(bodies.length);
      const near = bodies.filter((p) => p.depth === 2);
      expect(near.length).toBeGreaterThan(0);
      expect(near.length).toBeLessThan(bodies.length);
      const pieces = allPieces(actors);
      expect(pieces.length).toBe(bodies.length + near.length);
      // Each picture stands on its body's base, as wide as the body and as
      // tall as the game drew it.
      const placed = layers(actors).flatMap((a) =>
        piecesOf(a).map((p) => ({ graphic: p.graphic, x: a.pos.x + p.x, y: a.pos.y + p.y })),
      );
      for (const [p, pic] of pics) {
        for (const c of [pic.day, pic.night!]) {
          const at = placed.filter((q) => q.graphic instanceof ex.Sprite && (q.graphic.image.image as unknown) === c);
          expect(at).toHaveLength(1);
          expect(at[0].x).toBe(p.tile * TILE);
          expect(at[0].y).toBe(-(p.base * FLOOR) - c.height);
        }
      }
      // Only the lit pictures fade with the street lamps.
      expect(nightLayers(actors, clock).flatMap(piecesOf).length).toBe(near.length);
    });

    it("keeps a city with no building hook as it was", () => {
      const { eng } = fakeEngine(600);
      const plain = allPieces(buildSkyline(eng, SEED)).length;
      setSceneryLook({ sky: () => "#000000" });
      expect(allPieces(buildSkyline(fakeEngine(600).eng, SEED)).length).toBe(plain);
    });
  });
});
