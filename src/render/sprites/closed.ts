import type { RenderUnit } from "../renderModel";
import { withoutLayers } from "../pixelSprites/layers";
import { rand, type DrawCtx } from "./common";

/** Tarp colors (body, fold highlight, fold shadow), a shade darker at night so
 *  the sheet sits with the dark rooms around it. */
const TARP_DAY = ["#3a78c8", "#6c9fdc", "#2a5a9c"] as const;
const TARP_NIGHT = ["#2c5c9a", "#5079b0", "#1f4475"] as const;
/** Spacing of the hooks the tarp hangs from, which scallop its top edge. */
const HOOK = 7;

/**
 * A closed room: one the game has closed for a while (a burst water main,
 * say). It keeps its tenant but holds nobody, so it draws as its tenanted
 * look with no one in it, behind an opaque blue tarp hung from a rod (its
 * top scalloped between the hooks, its hem uneven, uneven vertical folds) with
 * a strip of caution tape sagging across. It paints flat: the tarp covers the
 * furniture. The room underneath draws still (animation clock 0, an empty
 * garage, an empty recycling pile, no dead-parking mark), so a closed room is
 * one picture whatever the clock and the tower's loads read.
 */
export function drawClosed(
  d: DrawCtx,
  u: RenderUnit,
  x: number,
  y: number,
  w: number,
  h: number,
  drawOpen: (still: DrawCtx, open: RenderUnit) => void,
): void {
  const { ctx } = d;
  if (w < 8 || h < 8) return;
  // The room shows only around the tarp's edges: above the scallops and under the hem.
  const still: DrawCtx = { ...d, anim: 0, parkingUse: 0, parkingDead: false, recycleFill: 0 };
  withoutLayers(() => drawOpen(still, { ...u, state: "occupied", occupants: 0, outForMeal: 0 }));
  tarp(ctx, x, y + 3, w, h - 4, d.lit ? TARP_NIGHT : TARP_DAY);
  cautionTape(ctx, x, y + Math.round(h * 0.42), w, Math.min(4, w / 30));
}

/** An exact integer hash in 0..1, so a room's folds never move between draws,
 *  browsers or bakes and the atlas stays stable. */
const jitter = (n: number): number => rand(n * 7919 + 13);

/** An opaque tarp hung from a rod at `top`, `height` pixels tall. */
function tarp(
  ctx: CanvasRenderingContext2D,
  x: number,
  top: number,
  w: number,
  height: number,
  [body, light, dark]: readonly [string, string, string],
): void {
  ctx.fillStyle = "#5b5f66";
  ctx.fillRect(x, top - 1, w, 1);
  ctx.fillStyle = body;
  for (let tx = 1; tx < w - 1; tx++) {
    const scallop = Math.round(Math.sin((((tx - 1) % HOOK) / HOOK) * Math.PI) * 1.4);
    const hem = Math.round(jitter(Math.floor(tx / 5)) * 2);
    ctx.fillRect(x + tx, top + scallop, 1, height - scallop - hem);
  }
  let fx = 3;
  for (let n = 1; fx < w - 3; n++) {
    ctx.fillStyle = light;
    ctx.fillRect(x + fx, top + 2, 1, height - 4);
    ctx.fillStyle = dark;
    ctx.fillRect(x + fx + 1, top + 2, 1, height - 4);
    fx += 6 + Math.round(jitter(n) * 7);
  }
  ctx.fillStyle = "#e6e6e6";
  for (let hx = 1; hx < w - 1; hx += HOOK) ctx.fillRect(x + hx, top, 1, 1);
}

/** A strip of caution tape tied at both walls at `y0`, sagging `sag` pixels in
 *  the middle, three pixels thick, yellow with black stripes. */
function cautionTape(ctx: CanvasRenderingContext2D, x: number, y0: number, w: number, sag: number): void {
  for (let tx = 0; tx < w; tx++) {
    const t = (2 * tx) / (w - 1) - 1;
    const ty = Math.round(y0 + sag * (1 - t * t));
    // The stripes run diagonally, so each column is at most two runs of color.
    for (let k = 0; k < 3;) {
      const yellow = Math.floor((tx + k) / 3) % 2 === 0;
      let run = 1;
      while (k + run < 3 && Math.floor((tx + k + run) / 3) % 2 === (yellow ? 0 : 1)) run++;
      ctx.fillStyle = yellow ? "#f2c81b" : "#1a1a1a";
      ctx.fillRect(x + tx, ty + k, 1, run);
      k += run;
    }
  }
  ctx.fillStyle = "#c9a215";
  ctx.fillRect(x, y0 - 1, 2, 5);
  ctx.fillRect(x + w - 2, y0 - 1, 2, 5);
}
