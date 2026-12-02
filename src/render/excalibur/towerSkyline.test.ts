import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import * as ex from "excalibur";
import { skylineCity, windowGrid } from "../skylineCity";
import { buildSkyline } from "./towerSkyline";
import type { TowerEngine } from "./TowerEngine";

/**
 * The skyline against a stub engine: how many actors it adds (one per solid
 * piece, the window grids, the beacons and the clock that fades them),
 * and that the night pieces follow the street lamps. Pixels stay the visual
 * tier's job.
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
        get: (o, p) => (p in o ? (o as Record<string | symbol, unknown>)[p] : () => undefined),
        set: (o, p, v) => (((o as Record<string | symbol, unknown>)[p] = v), true),
      });
    const ctx = absorb({});
    return absorb({ width: 0, height: 0, getContext: () => ctx }) as unknown as HTMLCanvasElement;
  }) as typeof document.createElement);
});

afterAll(() => {
  vi.restoreAllMocks();
});

function fakeEngine(minuteOfDay: number): { eng: TowerEngine; added: ex.Actor[]; clock: { minuteOfDay: number } } {
  const added: ex.Actor[] = [];
  const clock = { minuteOfDay };
  const eng = { engine: { add: (a: ex.Actor) => void added.push(a) }, sim: { clock } } as unknown as TowerEngine;
  return { eng, added, clock };
}

/** Fires the clock actor's preupdate, as the engine does each frame. */
const tick = (actors: ex.Actor[]): void => {
  actors[actors.length - 1].events.emit("preupdate", {} as never);
};

describe("towerSkyline", () => {
  it("adds a piece per body or roof, day and night grids, a beacon per mast or spire, and a clock", () => {
    const city = skylineCity(SEED);
    const grids = city.pieces.filter((p) => windowGrid(p));
    const near = grids.filter((p) => p.depth === 2).length;
    const far = grids.length - near;
    expect(near).toBeGreaterThan(0);
    expect(far).toBeGreaterThan(0);
    const { eng, added } = fakeEngine(600);
    expect(city.beacons.length).toBeGreaterThan(0);
    const actors = buildSkyline(eng, SEED);
    expect(actors).toEqual(added);
    expect(actors.length).toBe(city.pieces.length + 2 * near + far + city.beacons.length + 1);
  });

  it("fades the lit windows and beacons with the street lamps", () => {
    const { eng, clock } = fakeEngine(12 * 60);
    const actors = buildSkyline(eng, SEED);
    const city = skylineCity(SEED);
    const bodies = actors.slice(0, city.pieces.length);
    const beacons = actors.slice(actors.length - 1 - city.beacons.length, actors.length - 1);
    tick(actors);
    for (const b of beacons) expect(b.graphics.opacity).toBe(0);
    clock.minuteOfDay = 22 * 60;
    tick(actors);
    for (const b of beacons) expect(b.graphics.opacity).toBe(1);
    clock.minuteOfDay = 19 * 60;
    tick(actors);
    for (const b of beacons) expect(b.graphics.opacity).toBeCloseTo(0.5);
    // The buildings themselves never fade.
    for (const b of bodies) expect(b.graphics.opacity).toBe(1);
  });
});
