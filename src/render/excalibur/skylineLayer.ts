/**
 * One stretch of one skyline band drawn as a single graphic. Each piece is a
 * shared graphic (a solid fill, a window sprite, a beacon) placed inside it,
 * and stretched when it is a solid fill, so a stretch of city is one actor to
 * update and cull instead of one actor per piece.
 */
import * as ex from "excalibur";

/** One piece: `graphic` drawn at (x, y) inside the layer, scaled by (sx, sy). */
export interface LayerPiece {
  graphic: ex.Graphic;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

export class SkylineLayer extends ex.Graphic {
  constructor(
    readonly pieces: readonly LayerPiece[],
    width: number,
    height: number,
  ) {
    super();
    this.width = width;
    this.height = height;
  }

  clone(): SkylineLayer {
    const copy = new SkylineLayer(this.pieces, this.width, this.height);
    copy.opacity = this.opacity;
    return copy;
  }

  protected _drawImage(ctx: ex.ExcaliburGraphicsContext, x: number, y: number): void {
    for (const p of this.pieces) {
      ctx.save();
      ctx.translate(x + p.x, y + p.y);
      if (p.sx !== 1 || p.sy !== 1) ctx.scale(p.sx, p.sy);
      p.graphic.draw(ctx, 0, 0);
      ctx.restore();
    }
  }
}
