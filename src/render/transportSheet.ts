import type { FacilityKind, RenderTransport } from "./renderModel";
import type { AtlasRect } from "./atlas/schema";

/**
 * Shafts, cabs and flights drawn from a game's own image sheet instead of the
 * procedural painters, the transport twin of `roomSheet`. A game registers one
 * {@link TransportSheet}; each shaft, cab and one-story flight asks it first,
 * and a kind it does not claim is drawn as before. With nothing registered
 * nothing here runs, and every signature and cache key stays as it was.
 *
 * Pictures are addressed like the atlas archive's (`AtlasRect`): a page index
 * and a rect in 1x pixels, stretched to the piece's width. A frame drawn at
 * the catalog width lands pixel for pixel.
 */

/** The pictures one elevator kind is put together from. Each floor of the
 *  shaft draws `stop` or `pass` (a floor the car skips), stacked from the top;
 *  the caps go over the first and last floor at their own height. */
export interface ShaftSheet {
  /** One floor where the car stops, a floor tall. */
  readonly stop: AtlasRect;
  /** One floor the car passes without stopping. */
  readonly pass: AtlasRect;
  /** The machine housing over the top floor. */
  readonly capTop: AtlasRect;
  /** The pit housing under the bottom floor. */
  readonly capBottom: AtlasRect;
  /** The cab behind its riders, a floor tall. */
  readonly cabBack: AtlasRect;
  /** The cab in front of its riders (gate, frame). The FULL bar and the
   *  direction lantern are still drawn over it, so every look keeps them. */
  readonly cabFront: AtlasRect;
}

export interface TransportSheet {
  /** The decoded sheet pages, by index. */
  readonly pages: readonly CanvasImageSource[];
  /** The pictures for an elevator kind, or undefined to draw it as before. */
  shaft(kind: FacilityKind): ShaftSheet | undefined;
  /** A straight one-story flight (stairs or an escalator), a floor tall,
   *  drawn on the departure floor; undefined to draw it as before. Flights
   *  that wind or climb a tall lobby are always drawn as before. */
  flight(kind: FacilityKind): AtlasRect | undefined;
}

let active: TransportSheet | null = null;
let generation = 0;

/** Register the sheet every shaft, cab and flight asks first, or null for
 *  none. Set it before the tower scene draws: changing it bumps
 *  {@link transportSheetGeneration}, which the shaft signature and the cab
 *  parts carry, so a live scene redraws its shafts at its next structural
 *  sync and new cabs take the new pictures. */
export function setTransportSheet(sheet: TransportSheet | null): void {
  if (sheet === active) return;
  active = sheet;
  generation++;
}

/** The registered sheet, or null. */
export function transportSheet(): TransportSheet | null {
  return active;
}

/** How many times the sheet has changed; 0 while none was ever set, so the
 *  web's signatures stay as they are. */
export function transportSheetGeneration(): number {
  return generation;
}

function blit(
  ctx: CanvasRenderingContext2D,
  page: CanvasImageSource,
  r: AtlasRect,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.drawImage(page, r.x, r.y, r.w, r.h, x, y, w, h);
}

/** Draw `t` from the sheet at the shaft's rect. False when the sheet does not
 *  claim it (or a page is missing), so the procedural painter draws it. */
export function paintSheetTransport(
  ctx: CanvasRenderingContext2D,
  sheet: TransportSheet,
  t: RenderTransport,
  sx: number,
  topY: number,
  w: number,
  floorH: number,
  winds: boolean,
): boolean {
  const s = sheet.shaft(t.kind);
  if (s) {
    const pages = sheet.pages;
    const parts = [s.stop, s.pass, s.capTop, s.capBottom];
    if (parts.some((r) => !pages[r.page])) return false;
    const floors = t.top - t.bottom + 1;
    const skip = t.skipFloors && t.skipFloors.length ? new Set(t.skipFloors) : null;
    for (let fl = 0; fl < floors; fl++) {
      const r = skip && skip.has(t.top - fl) ? s.pass : s.stop;
      blit(ctx, pages[r.page]!, r, sx, topY + fl * floorH, w, floorH);
    }
    blit(ctx, pages[s.capTop.page]!, s.capTop, sx, topY, w, s.capTop.h);
    const bottom = topY + floors * floorH;
    blit(ctx, pages[s.capBottom.page]!, s.capBottom, sx, bottom - s.capBottom.h, w, s.capBottom.h);
    return true;
  }
  if (winds || t.top - t.bottom !== 1) return false;
  const f = sheet.flight(t.kind);
  const page = f && sheet.pages[f.page];
  if (!f || !page) return false;
  blit(ctx, page, f, sx, topY + floorH, w, floorH);
  return true;
}

/** Draw the back or front of a cab of `kind` from the sheet into a cab-sized
 *  picture. False when the sheet does not claim the kind. */
export function paintSheetCab(
  ctx: CanvasRenderingContext2D,
  sheet: TransportSheet,
  kind: FacilityKind,
  part: "cabBack" | "cabFront",
  w: number,
  floorH: number,
): boolean {
  const r = sheet.shaft(kind)?.[part];
  const page = r && sheet.pages[r.page];
  if (!r || !page) return false;
  blit(ctx, page, r, 0, 0, Math.max(1, Math.round(w)), floorH);
  return true;
}
