/**
 * Draws the city behind the lot (`skylineCity.ts`). Every solid piece shares
 * one 2x2 raster per depth, stretched by actor scale (nearest sampling keeps
 * a solid fill exact), and every window grid is one actor with a small
 * repeating texture, so the whole city costs a few tiny bitmaps however tall
 * it is. The lit windows and beacons fade with the street lamps
 * (`lampAlpha`), set by one clock actor only when the value changes.
 */
import * as ex from "excalibur";
import type { TowerEngine } from "./TowerEngine";
import { Z } from "../depthPlanes";
import { FLOOR, TILE } from "../scale";
import {
  SKYLINE_CITY_FILLS,
  LIT_SHARE,
  WINDOW_COLUMN_TILES,
  WINDOW_PATTERN,
  WINDOW_VARIANTS,
  litWindow,
  skylineCity,
  windowGrid,
  type SkylineDepth,
} from "../skylineCity";
import { lampAlpha } from "./towerSceneryDraw";

const BODY_Z: Record<SkylineDepth, number> = { 0: Z.skylineFar - 1, 1: Z.skylineFar, 2: Z.skylineNear };
/** Windows sit just in front of their own band's bodies. */
const WINDOW_LIFT = 0.25;

function solid(css: string): ex.Canvas {
  return new ex.Canvas({
    width: 2,
    height: 2,
    cache: true,
    draw: (ctx) => {
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 2, 2);
    },
  });
}

/** One repeating window pattern: by day faint glass, by night (`lit`) warm
 *  panes in loose office-sized runs. */
function windowTexture(depth: SkylineDepth, variant: number, lit: boolean): ex.ImageSource {
  const colW = Math.round(WINDOW_COLUMN_TILES[depth] * TILE);
  const rowH = Math.round(FLOOR);
  const canvas = document.createElement("canvas");
  canvas.width = colW * WINDOW_PATTERN.cols;
  canvas.height = rowH * WINDOW_PATTERN.rows;
  const ctx = canvas.getContext("2d")!;
  const near = depth === 2;
  const paneW = Math.max(2, Math.round(colW * (near ? 0.5 : 0.4)));
  const paneH = Math.round(rowH * (near ? 0.42 : 0.34));
  // By day only the near band shows glass; the far band stays a plain mass.
  const litPane = near ? "rgba(255, 214, 140, 0.9)" : "rgba(255, 220, 160, 0.5)";
  ctx.fillStyle = lit ? litPane : "rgba(150, 176, 214, 0.22)";
  if (lit || near) {
    for (let row = 0; row < WINDOW_PATTERN.rows; row++) {
      for (let col = 0; col < WINDOW_PATTERN.cols; col++) {
        if (lit && !litWindow(variant + depth * 10, col, row, LIT_SHARE[depth])) continue;
        ctx.fillRect(col * colW + Math.floor((colW - paneW) / 2), row * rowH + Math.round(rowH * 0.3), paneW, paneH);
      }
    }
  }
  // The canvas is the image itself, so the texture is ready before the first
  // draw. fromHtmlCanvasElement would decode a copy through toBlob first, and
  // the windows would pop in a few frames after the city. An image's size
  // reads as naturalWidth and naturalHeight, which a canvas lacks.
  Object.defineProperties(canvas, {
    naturalWidth: { value: canvas.width },
    naturalHeight: { value: canvas.height },
  });
  return ex.ImageSource.fromHtmlImageElement(canvas as unknown as HTMLImageElement, {
    wrapping: { x: ex.ImageWrapping.Repeat, y: ex.ImageWrapping.Repeat },
    filtering: ex.ImageFiltering.Pixel,
  });
}

/** Build the city for `seed`; returns its actors. */
export function buildSkyline(engine: TowerEngine, seed: number): ex.Actor[] {
  const actors: ex.Actor[] = [];
  const fills = SKYLINE_CITY_FILLS.map(solid);
  const city = skylineCity(seed);
  const add = (a: ex.Actor): ex.Actor => {
    engine.engine.add(a);
    actors.push(a);
    return a;
  };
  for (const p of city.pieces) {
    const h = p.hFloors * FLOOR;
    const a = add(
      new ex.Actor({
        pos: ex.vec(p.tile * TILE, -(p.base * FLOOR) - h),
        width: 2,
        height: 2,
        anchor: ex.vec(0, 0),
        z: BODY_Z[p.depth],
        scale: ex.vec((p.w * TILE) / 2, h / 2),
      }),
    );
    a.graphics.use(fills[p.depth]);
  }
  const nightly: ex.Actor[] = [];
  const textures = new Map<string, ex.ImageSource>();
  const texture = (depth: SkylineDepth, variant: number, lit: boolean): ex.ImageSource => {
    const key = `${depth}/${variant}/${lit}`;
    let t = textures.get(key);
    if (!t) textures.set(key, (t = windowTexture(depth, variant, lit)));
    return t;
  };
  // Canvas 2D (the fallback without WebGL) clips an oversized source view
  // instead of repeating it, so the windows draw only on WebGL.
  const repeats = !(engine.engine.graphicsContext instanceof ex.ExcaliburGraphicsContext2DCanvas);
  for (const p of repeats ? city.pieces : []) {
    const g = windowGrid(p);
    if (!g) continue;
    const variant = Math.abs(Math.round(p.tile)) % WINDOW_VARIANTS;
    const w = Math.round(g.w * TILE);
    const h = Math.round(g.hFloors * FLOOR);
    const pos = ex.vec(Math.round(g.tile * TILE), -Math.round((g.base + g.hFloors) * FLOOR));
    for (const lit of p.depth === 2 ? [false, true] : [true]) {
      const a = add(new ex.Actor({ pos, anchor: ex.vec(0, 0), z: BODY_Z[p.depth] + WINDOW_LIFT + (lit ? 0.1 : 0) }));
      // A source view bigger than the small texture repeats it on the GPU
      // (the texture wraps), with no per-grid bitmap.
      const sourceView = { x: 0, y: 0, width: w, height: h };
      const destSize = { width: w, height: h };
      a.graphics.use(new ex.Sprite({ image: texture(p.depth, variant, lit), sourceView, destSize }));
      if (lit) nightly.push(a);
    }
  }
  const beacon = solid("rgb(255, 70, 60)");
  for (const b of city.beacons) {
    const a = add(
      new ex.Actor({
        pos: ex.vec(Math.round(b.tile * TILE) - 1, -Math.round(b.floors * FLOOR) - 2),
        width: 2,
        height: 2,
        anchor: ex.vec(0, 0),
        z: BODY_Z[b.depth] + WINDOW_LIFT,
        scale: ex.vec(b.depth === 2 ? 1.5 : 1, b.depth === 2 ? 1.5 : 1),
      }),
    );
    a.graphics.use(beacon);
    nightly.push(a);
  }
  if (nightly.length) {
    // One actor follows the clock and sets the night pieces' opacity.
    const clock = add(new ex.Actor({ pos: ex.vec(0, 0) }));
    let last = -1;
    clock.on("preupdate", () => {
      const a = lampAlpha(engine.sim.clock.minuteOfDay / 60);
      if (a === last) return;
      last = a;
      // A hidden graphic skips its draw entirely; opacity 0 alone would still
      // shade every night piece through the day.
      for (const n of nightly) {
        n.graphics.opacity = a;
        n.graphics.isVisible = a > 0;
      }
    });
  }
  return actors;
}
