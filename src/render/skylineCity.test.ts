import { describe, it, expect } from "vitest";
import { catalogFor } from "../tests/catalogFixture";
import { skylineRects } from "./sceneryLayout";
import { WINDOW_COLUMN_TILES, litWindow, skylineCity, windowGrid, type SkylinePiece } from "./skylineCity";

const WORLD = catalogFor("classic").world;

describe("skylineCity", () => {
  it("lays the same city for the same seed, and another for another seed", () => {
    expect(skylineCity(4400, WORLD)).toEqual(skylineCity(4400, WORLD));
    expect(JSON.stringify(skylineCity(4400, WORLD))).not.toBe(JSON.stringify(skylineCity(4401, WORLD)));
  });

  it("keeps the scene's two bands as its far and near bands", () => {
    const bodies = skylineCity(7, WORLD).pieces.filter((p) => p.body && p.depth > 0);
    expect(bodies.map((p) => ({ tile: p.tile, w: p.w, hFloors: p.hFloors, depth: p.depth - 1 }))).toEqual(
      skylineRects(7, WORLD).map((r) => ({ tile: r.tile, w: r.w, hFloors: r.hFloors, depth: r.depth })),
    );
  });

  it("adds a haze band behind them, roofs and beacons", () => {
    const city = skylineCity(11, WORLD);
    expect(city.pieces.some((p) => p.body && p.depth === 0)).toBe(true);
    expect(city.pieces.some((p) => !p.body)).toBe(true);
    expect(city.beacons.length).toBeGreaterThan(0);
  });

  it("sits every roof piece on top of something and every beacon on a roof", () => {
    const city = skylineCity(23, WORLD);
    const tops = new Set(city.pieces.map((p) => +(p.base + p.hFloors).toFixed(6)));
    for (const p of city.pieces) {
      if (p.body) expect(p.base).toBe(0);
      else expect(tops.has(+p.base.toFixed(6))).toBe(true);
    }
    for (const b of city.beacons) expect(tops.has(+b.floors.toFixed(6))).toBe(true);
  });

  it("fits a whole number of window columns and floors inside a body", () => {
    const body: SkylinePiece = { tile: 40, w: 12.3, base: 0, hFloors: 20.6, depth: 2, body: true };
    const g = windowGrid(body)!;
    const cols = g.w / WINDOW_COLUMN_TILES[2];
    expect(cols).toBeCloseTo(Math.round(cols));
    expect(Number.isInteger(g.hFloors)).toBe(true);
    expect(g.tile).toBeGreaterThan(body.tile);
    expect(g.tile + g.w).toBeLessThan(body.tile + body.w);
    expect(g.base + g.hFloors).toBeLessThanOrEqual(body.hFloors);
  });

  it("gives the haze band and roof pieces no windows", () => {
    expect(windowGrid({ tile: 0, w: 12, base: 0, hFloors: 30, depth: 0, body: true })).toBeNull();
    expect(windowGrid({ tile: 0, w: 12, base: 30, hFloors: 6, depth: 2, body: false })).toBeNull();
  });

  it("gives a body too small for two columns or two floors no windows", () => {
    expect(windowGrid({ tile: 0, w: 2, base: 0, hFloors: 20, depth: 2, body: true })).toBeNull();
    expect(windowGrid({ tile: 0, w: 12, base: 0, hFloors: 2.5, depth: 2, body: true })).toBeNull();
  });

  it("lights some windows at night but not all", () => {
    let lit = 0;
    let total = 0;
    for (let v = 0; v < 3; v++) {
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 12; col++) {
          total++;
          if (litWindow(v, col, row, 0.3)) lit++;
        }
      }
    }
    expect(lit / total).toBeGreaterThan(0.1);
    expect(lit / total).toBeLessThan(0.45);
  });
});
