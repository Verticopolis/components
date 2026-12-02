/**
 * The city behind the lot: three bands of buildings, a faint haze far off
 * behind the two of old, with setbacks, spires and masts on the roofs (red
 * beacons on them at night) and rows of windows on the near and far bands
 * that light up as the street lamps come on. It is a pure function of the
 * tower's founding seed, so a tower keeps its city for life, and it draws
 * only solid fills and small repeating window textures, so the whole city
 * costs a handful of tiny bitmaps.
 */
import { viewWorld, type ViewWorld } from "../presentation/viewWorld";
import { SKYLINE_BANDS, hash01, skylineOverscanTiles, type SkylineBand } from "./sceneryLayout";

/** 0 = the haze band (farthest), 1 = far, 2 = near. */
export type SkylineDepth = 0 | 1 | 2;

/** One solid piece of a skyline building: its body, or a setback, spire or
 *  mast on its roof. Tiles from the lot's left edge, floors above ground. */
export interface SkylinePiece {
  tile: number;
  w: number;
  /** Where the piece starts, in floors above the ground. */
  base: number;
  hFloors: number;
  depth: SkylineDepth;
  /** The building's body (windows go on bodies only). */
  body: boolean;
}

/** A red light on a mast or spire top, lit at night. */
export interface SkylineBeacon {
  tile: number;
  floors: number;
  depth: SkylineDepth;
}

export interface SkylineCity {
  pieces: SkylinePiece[];
  beacons: SkylineBeacon[];
}

/** The haze band behind the scene's two: taller, narrower, more of them. */
const HAZE_BAND: SkylineBand = {
  depth: 0,
  start: 9,
  step: 13,
  w: { base: 7, span: 6, key: 17 },
  hFloors: { base: 16, span: 30, key: 19 },
};

/** Fills by depth: the haze, then the far and near bands. */
export const SKYLINE_CITY_FILLS = [
  "rgba(64, 80, 118, 0.22)",
  "rgba(62, 76, 108, 0.85)",
  "rgba(42, 53, 80, 0.97)",
] as const;

/** The roof a building gets, from its seed: none, one or two setbacks, a
 *  spire, or a mast with a beacon. */
function roof(seed: number, b: SkylinePiece, out: SkylineCity): void {
  const r = hash01(seed * 5 + b.tile * 31 + b.depth);
  const top = b.base + b.hFloors;
  const mid = b.tile + b.w / 2;
  if (r < 0.25) return;
  if (r < 0.6) {
    // Setbacks: one, or two on a tall building.
    const steps = b.hFloors > 20 && r > 0.45 ? 2 : 1;
    let w = b.w;
    let at = top;
    for (let i = 0; i < steps; i++) {
      w *= 0.62;
      const h = 2 + hash01(seed + b.tile * 7 + i) * 4;
      out.pieces.push({ tile: mid - w / 2, w, base: at, hFloors: h, depth: b.depth, body: false });
      at += h;
    }
    return;
  }
  if (r < 0.8) {
    // A spire on a narrow crown.
    const crownW = b.w * 0.4;
    out.pieces.push({ tile: mid - crownW / 2, w: crownW, base: top, hFloors: 2, depth: b.depth, body: false });
    const h = 4 + hash01(seed + b.tile * 11) * 6;
    out.pieces.push({ tile: mid - 0.3, w: 0.6, base: top + 2, hFloors: h, depth: b.depth, body: false });
    out.beacons.push({ tile: mid, floors: top + 2 + h, depth: b.depth });
    return;
  }
  // A mast off center.
  const x = b.tile + b.w * (0.25 + hash01(seed + b.tile * 13) * 0.5);
  const h = 3 + hash01(seed + b.tile * 17) * 4;
  out.pieces.push({ tile: x - 0.15, w: 0.3, base: top, hFloors: h, depth: b.depth, body: false });
  out.beacons.push({ tile: x, floors: top + h, depth: b.depth });
}

/** The city for `seed`: the haze band, the scene's two bands (as far and
 *  near), and the roofs. */
export function skylineCity(seed: number, world: ViewWorld = viewWorld()): SkylineCity {
  const out: SkylineCity = { pieces: [], beacons: [] };
  const from = -skylineOverscanTiles(world);
  const to = world.lotWidth + skylineOverscanTiles(world);
  const bands: { band: SkylineBand; depth: SkylineDepth }[] = [
    { band: HAZE_BAND, depth: 0 },
    { band: SKYLINE_BANDS[0], depth: 1 },
    { band: SKYLINE_BANDS[1], depth: 2 },
  ];
  for (const { band: b, depth } of bands) {
    for (let t = from + b.start; t < to; t += b.step) {
      const body: SkylinePiece = {
        tile: t,
        w: b.w.base + hash01(seed + t * b.w.key) * b.w.span,
        base: 0,
        hFloors: b.hFloors.base + hash01(seed + t * b.hFloors.key) * b.hFloors.span,
        depth,
        body: true,
      };
      out.pieces.push(body);
      roof(seed, body, out);
    }
  }
  return out;
}

/** The window grid on a body: one window column per `col` tiles, one row
 *  per floor, inset from the body's edges, in whole columns and rows. */
export interface WindowGrid {
  tile: number;
  w: number;
  base: number;
  hFloors: number;
}

/** Window columns are a tile apart on the near band and closer on the far. */
export const WINDOW_COLUMN_TILES: Record<SkylineDepth, number> = { 0: 0.6, 1: 0.7, 2: 1 };

export function windowGrid(b: SkylinePiece): WindowGrid | null {
  // The haze band is too far off for windows; they would only read as noise.
  if (!b.body || b.depth === 0) return null;
  const col = WINDOW_COLUMN_TILES[b.depth];
  const cols = Math.floor((b.w - col) / col);
  const rows = Math.floor(b.hFloors - 1);
  if (cols < 2 || rows < 2) return null;
  const w = cols * col;
  return { tile: b.tile + (b.w - w) / 2, w, base: 0.5, hFloors: rows };
}

/** The share of offices lit at night, by depth: fewer on the far band, so
 *  the near band's lights lead. */
export const LIT_SHARE: Record<SkylineDepth, number> = { 0: 0, 1: 0.18, 2: 0.3 };

/** Which windows of a repeating pattern are lit at night, in loose runs so
 *  whole offices read as lit: about `share` of the offices, most of their
 *  windows. `variant` picks one of a few patterns, so neighbors differ. */
export function litWindow(variant: number, col: number, row: number, share: number): boolean {
  const office = hash01(variant * 977 + row * 53 + Math.floor(col / 3) * 7);
  return office < share && hash01(variant * 131 + row * 17 + col * 3) < 0.85;
}

/** The number of window patterns per depth. */
export const WINDOW_VARIANTS = 3;
/** A window pattern's size, in window columns and floors, before it repeats. */
export const WINDOW_PATTERN = { cols: 12, rows: 8 } as const;
