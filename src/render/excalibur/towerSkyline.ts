/**
 * Draws the city behind the lot (`skylineCity.ts`). Every solid piece shares
 * one 2x2 raster per depth, stretched to its size (nearest sampling keeps a
 * solid fill exact), and every window grid is a sprite of a small repeating
 * texture, so the whole city costs a few tiny bitmaps however tall it is.
 * The pieces are drawn by a few dozen layer actors, one per plane and
 * stretch of city (`SkylineLayer`), instead of one actor each. The lit
 * windows and beacons fade with the street lamps (`lampAlpha`), set by one
 * clock actor only when the value changes. Without a graphics card
 * (`drawsInSoftware`) the city is plainer: no haze band and no windows, the
 * layers that cost the most fill there.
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
  type SkylinePiece,
} from "../skylineCity";
import { lampAlpha } from "./towerSceneryDraw";
import { SkylineLayer } from "./skylineLayer";
import { drawsInSoftware } from "./softwareRenderer";
import { sceneryLook, type SceneryLook } from "../sceneryLook";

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
  return canvasImage(canvas, ex.ImageWrapping.Repeat);
}

/** A canvas as an image the GPU samples by pixel. The canvas is the image
 *  itself, so the texture is ready before the first draw. fromHtmlCanvasElement
 *  would decode a copy through toBlob first, and the picture would pop in a few
 *  frames after the city. An image's size reads as naturalWidth and
 *  naturalHeight, which a canvas lacks. */
function canvasImage(canvas: HTMLCanvasElement, wrap: ex.ImageWrapping): ex.ImageSource {
  Object.defineProperties(canvas, {
    naturalWidth: { value: canvas.width, configurable: true },
    naturalHeight: { value: canvas.height, configurable: true },
  });
  return ex.ImageSource.fromHtmlImageElement(canvas as unknown as HTMLImageElement, {
    wrapping: { x: wrap, y: wrap },
    filtering: ex.ImageFiltering.Pixel,
  });
}

/** How wide a stretch of city one layer actor covers, in pixels: wide enough
 *  that the whole city is a few dozen actors, narrow enough that the stretches
 *  off screen are culled. */
const STRETCH = 128 * TILE;

/** A layer's pieces before it is placed: world positions and drawn sizes. */
interface Stretch {
  z: number;
  nightly: boolean;
  pieces: { graphic: ex.Graphic; x: number; y: number; sx: number; sy: number; w: number; h: number }[];
}

/** Build the city for `seed`; returns its actors. */
export function buildSkyline(engine: TowerEngine, seed: number): ex.Actor[] {
  const stretches = new Map<string, Stretch>();
  /** Puts `graphic` at world (x, y), drawn w by h after its (sx, sy) stretch,
   *  into the layer for its plane and stretch of city. */
  const put: Put = (z, nightly, graphic, x, y, sx, sy, w, h) => {
    const key = `${z}/${nightly}/${Math.floor(x / STRETCH)}`;
    let s = stretches.get(key);
    if (!s) stretches.set(key, (s = { z, nightly, pieces: [] }));
    s.pieces.push({ graphic, x, y, sx, sy, w, h });
  };

  const fills = SKYLINE_CITY_FILLS.map(solid);
  const full = skylineCity(seed);
  const plain = drawsInSoftware(engine.engine.graphicsContext);
  const city = plain
    ? { pieces: full.pieces.filter((p) => p.depth !== 0), beacons: full.beacons.filter((b) => b.depth !== 0) }
    : full;
  const building = sceneryLook()?.building;
  if (building) {
    putLookCity(building, city.pieces, plain, fills, put);
    return place(engine, stretches);
  }
  for (const p of city.pieces) {
    const w = p.w * TILE;
    const h = p.hFloors * FLOOR;
    put(BODY_Z[p.depth], false, fills[p.depth], p.tile * TILE, -(p.base * FLOOR) - h, w / 2, h / 2, w, h);
  }
  const textures = new Map<string, ex.ImageSource>();
  const texture = (depth: SkylineDepth, variant: number, lit: boolean): ex.ImageSource => {
    const key = `${depth}/${variant}/${lit}`;
    let t = textures.get(key);
    if (!t) textures.set(key, (t = windowTexture(depth, variant, lit)));
    return t;
  };
  // Without a graphics card the window grids cost more fill than they are
  // worth (and Canvas 2D clips an oversized source view instead of repeating
  // it), so they draw only on a GPU.
  for (const p of plain ? [] : city.pieces) {
    const g = windowGrid(p);
    if (!g) continue;
    const variant = Math.abs(Math.round(p.tile)) % WINDOW_VARIANTS;
    const w = Math.round(g.w * TILE);
    const h = Math.round(g.hFloors * FLOOR);
    const x = Math.round(g.tile * TILE);
    const y = -Math.round((g.base + g.hFloors) * FLOOR);
    for (const lit of p.depth === 2 ? [false, true] : [true]) {
      // A source view bigger than the small texture repeats it on the GPU
      // (the texture wraps), with no per-grid bitmap.
      const sourceView = { x: 0, y: 0, width: w, height: h };
      const sprite = new ex.Sprite({
        image: texture(p.depth, variant, lit),
        sourceView,
        destSize: { width: w, height: h },
      });
      put(BODY_Z[p.depth] + WINDOW_LIFT + (lit ? 0.1 : 0), lit, sprite, x, y, 1, 1, w, h);
    }
  }
  const beacon = solid("rgb(255, 70, 60)");
  for (const b of city.beacons) {
    const scale = b.depth === 2 ? 1.5 : 1;
    const x = Math.round(b.tile * TILE) - 1;
    const y = -Math.round(b.floors * FLOOR) - 2;
    put(BODY_Z[b.depth] + WINDOW_LIFT, true, beacon, x, y, scale, scale, 2 * scale, 2 * scale);
  }
  return place(engine, stretches);
}

type Put = (
  z: number,
  nightly: boolean,
  graphic: ex.Graphic,
  x: number,
  y: number,
  sx: number,
  sy: number,
  w: number,
  h: number,
) => void;

/** Puts a game's own buildings (`sceneryLook.ts`): no roofs, window grids or
 *  beacons of the city's own. Each picture becomes one texture however many
 *  pieces are cut from it. */
function putLookCity(
  building: NonNullable<SceneryLook["building"]>,
  pieces: readonly SkylinePiece[],
  plain: boolean,
  fills: readonly ex.Graphic[],
  put: Put,
): void {
  const images = new Map<HTMLCanvasElement, ex.ImageSource>();
  const image = (c: HTMLCanvasElement): ex.ImageSource => {
    let i = images.get(c);
    if (!i) images.set(c, (i = canvasImage(c, ex.ImageWrapping.Repeat)));
    return i;
  };
  for (const p of pieces) {
    if (!p.body) continue;
    const parts = building(p);
    if (!parts) {
      const w = p.w * TILE;
      const h = p.hFloors * FLOOR;
      put(BODY_Z[p.depth], false, fills[p.depth], p.tile * TILE, -(p.base * FLOOR) - h, w / 2, h / 2, w, h);
      continue;
    }
    const left = Math.round(p.tile * TILE);
    const ground = -Math.round(p.base * FLOOR);
    for (const part of parts) {
      const { width, height } = part.image;
      const src = part.source ?? { x: 0, y: 0, w: width, h: height };
      // A source past the picture's edge repeats on the GPU (the texture
      // wraps); Canvas 2D would clip it instead, so software leaves it out.
      const repeats = src.x < 0 || src.y < 0 || src.x + src.w > width || src.y + src.h > height;
      if (repeats && plain) continue;
      const sprite = new ex.Sprite({
        image: image(part.image),
        sourceView: { x: src.x, y: src.y, width: src.w, height: src.h },
        destSize: { width: part.w, height: part.h },
      });
      const z = BODY_Z[p.depth] + (part.night ? WINDOW_LIFT : 0);
      put(z, !!part.night, sprite, left + part.x, ground + part.y, 1, 1, part.w, part.h);
    }
  }
}

/** Puts each stretch on its own layer actor, and fades the night layers with
 *  the street lamps; returns the actors. */
function place(engine: TowerEngine, stretches: Map<string, Stretch>): ex.Actor[] {
  const actors: ex.Actor[] = [];
  const add = (a: ex.Actor): ex.Actor => {
    engine.engine.add(a);
    actors.push(a);
    return a;
  };
  const nightly: ex.Actor[] = [];
  for (const s of stretches.values()) {
    const left = Math.floor(Math.min(...s.pieces.map((p) => p.x)));
    const top = Math.floor(Math.min(...s.pieces.map((p) => p.y)));
    const right = Math.ceil(Math.max(...s.pieces.map((p) => p.x + p.w)));
    const bottom = Math.ceil(Math.max(...s.pieces.map((p) => p.y + p.h)));
    const pieces = s.pieces.map((p) => ({ graphic: p.graphic, x: p.x - left, y: p.y - top, sx: p.sx, sy: p.sy }));
    const a = add(new ex.Actor({ pos: ex.vec(left, top), anchor: ex.vec(0, 0), z: s.z }));
    a.graphics.use(new SkylineLayer(pieces, right - left, bottom - top));
    if (s.nightly) nightly.push(a);
  }
  if (nightly.length) {
    // One actor follows the clock and sets the night layers' opacity.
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
