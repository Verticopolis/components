import type { RenderUnit } from "../renderModel";
import { withoutLayers } from "../pixelSprites/layers";
import type { DrawCtx } from "./common";

/**
 * A closed room: one the game has closed for a while (a burst water main,
 * say). It keeps its tenant but holds nobody, so it draws as its tenanted
 * look with no one in it, covered by blue plastic sheeting with a strip of
 * caution tape across, and paints flat (the sheet covers the furniture).
 */
export function drawClosed(
  d: DrawCtx,
  u: RenderUnit,
  x: number,
  y: number,
  w: number,
  h: number,
  drawOpen: (open: RenderUnit) => void,
): void {
  const { ctx } = d;
  withoutLayers(() => drawOpen({ ...u, state: "occupied", occupants: 0, outForMeal: 0 }));
  // The room behind the sheet sits in shadow.
  ctx.fillStyle = "rgba(8,10,22,0.25)";
  ctx.fillRect(x, y, w, h);
  // The sheet, hung from the ceiling with its folds and grommets.
  ctx.fillStyle = "rgba(38,104,196,0.78)";
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = "rgba(150,195,245,0.55)";
  for (let fx = 6; fx < w - 2; fx += 11) ctx.fillRect(x + fx, y + 3, 1, h - 5);
  ctx.fillStyle = "rgba(10,40,90,0.5)";
  for (let fx = 11; fx < w - 2; fx += 11) ctx.fillRect(x + fx, y + 3, 1, h - 5);
  ctx.fillStyle = "#d9d9d9";
  for (let gx = 3; gx < w - 2; gx += 8) ctx.fillRect(x + gx, y + 4, 1, 1);
  cautionTape(ctx, x, y, w, Math.round(h * 0.62), Math.round(h * 0.38));
}

/** A strip of caution tape from the room's left edge at `y0` to its right
 *  edge at `y1` (offsets from `y`), four pixels thick, yellow with black
 *  stripes. */
function cautionTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, y0: number, y1: number): void {
  for (let tx = 0; tx < w; tx++) {
    const ty = y + Math.round(y0 + ((y1 - y0) * tx) / w);
    for (let t = 0; t < 4; t++) {
      ctx.fillStyle = Math.floor((tx + t) / 3) % 2 === 0 ? "#f2c81b" : "#151515";
      ctx.fillRect(x + tx, ty + t, 1, 1);
    }
  }
}
