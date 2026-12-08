import * as ex from "excalibur";

/**
 * A region's room layer: one canvas that keeps its pixels between paints, so
 * a repaint redraws only the rooms whose look changed instead of the whole
 * region. `ex.Canvas` resets its bitmap and redraws everything on every
 * flag, which at top speed in a busy tower meant repainting every room of two
 * regions every frame. Like `ex.Canvas`, the paint runs lazily on the next
 * draw after {@link RegionCanvas.flagDirty}, so a flagged off-screen region
 * waits until it scrolls into view, and a fresh one paints on its first draw.
 *
 * The context state each paint starts from matches what `ex.Raster` set up
 * before a raster (black fill, 1 px butt lines, no smoothing), so a room
 * paints the same pixels either way.
 */
export class RegionCanvas extends ex.Graphic {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  private dirty = true;

  constructor(
    width: number,
    height: number,
    private readonly paint: (ctx: CanvasRenderingContext2D) => void,
  ) {
    super({ width, height });
    this.canvas = document.createElement("canvas");
    this.canvas.width = width;
    this.canvas.height = height;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("No 2D canvas context for a region");
    this.ctx = ctx;
  }

  /** Whether the next draw paints first. */
  get isDirty(): boolean {
    return this.dirty;
  }

  /** Paint the pending rooms on the next draw. */
  flagDirty(): void {
    this.dirty = true;
  }

  /** Paint now if flagged, and have the next draw upload the canvas. */
  paintIfDirty(): void {
    if (!this.dirty) return;
    this.dirty = false;
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#000000";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.lineCap = "butt";
    ctx.setLineDash([]);
    this.paint(ctx);
    ctx.restore();
    // The renderer keeps one texture per canvas and re-uploads it only when asked.
    this.canvas.setAttribute("forceUpload", "true");
  }

  protected _drawImage(gfx: ex.ExcaliburGraphicsContext, x: number, y: number): void {
    this.paintIfDirty();
    gfx.drawImage(this.canvas, x, y);
  }

  clone(): RegionCanvas {
    throw new Error("A region canvas is never cloned");
  }
}
