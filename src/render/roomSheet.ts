import type { RenderUnit } from "./renderModel";
import type { AtlasRect, Placed } from "./atlas/schema";
import type { DrawCtx } from "./sprites";
import { geoVariant } from "./pixelSprites/common";
import { hasBusinessHours, isOpenAt } from "../presentation/viewKinds";
import { LATE_NIGHT_KINDS, isLateHour } from "./lateNight";
import { TILE } from "./scale";

/**
 * Rooms drawn from a game's own image sheet instead of the procedural
 * painters. A game registers one {@link RoomSheet}; every settled room asks it
 * first (`paintSettledUnit`), and a room it does not claim is drawn as before.
 * With nothing registered nothing here runs.
 *
 * Images are addressed like the atlas archive's (`AtlasRect`, `Placed`): a
 * page index and a rect in 1x pixels. A sheet's picture is stretched to the
 * room's rect, so a frame drawn at the room's catalog size lands pixel for
 * pixel.
 *
 * A room repaints only when its signature changes (`roomSignature`), so a
 * sheet may read only what the signature holds: the unit's kind, state,
 * width, occupants, outForMeal and subtype, the scene's {@link RoomSheetScene},
 * and the room's spot through `pick`.
 */

/** What a sheet draws for one room. */
export interface SheetRoom {
  /** The room's picture, stretched to the room's rect. */
  readonly base: AtlasRect;
  /** Drawn over the base in order (people, say), each at its own offset
   *  from the room's top-left in the base's pixels. */
  readonly layers?: readonly Placed[];
  /** Draw the room mirrored left to right. Never set it on a picture that
   *  holds lettering. */
  readonly mirror?: boolean;
  /** Repeat the base across the room's width at its own size, lined up with
   *  the tower's columns, for a room of any width (a lobby). */
  readonly repeat?: boolean;
}

/** The scene a sheet reads, the same inputs the room's signature holds. */
export interface RoomSheetScene {
  /** The tower's lights are on (evening and night). */
  readonly lit: boolean;
  /** For a kind with business hours: open at this hour. Null for the rest. */
  readonly open: boolean | null;
  /** A home or rental in its late-night hours, when its people are in bed. */
  readonly lateNight: boolean;
  /** A whole number in [0, n) fixed by the room's spot, for picking one of n
   *  layouts; another `axis` gives an independent pick. */
  pick(axis: number, n: number): number;
}

export interface RoomSheet {
  /** The decoded sheet pages, by index. */
  readonly pages: readonly CanvasImageSource[];
  /** The picture for a settled room. `undefined`: not this sheet's room, so
   *  the procedural painter draws it. `null`: this sheet's room with no frame,
   *  which draws a loud placeholder and logs an error (a set with a hole must
   *  never pass for finished art). */
  room(u: RenderUnit, scene: RoomSheetScene): SheetRoom | null | undefined;
}

let active: RoomSheet | null = null;
let generation = 0;

/** Register the sheet every settled room asks first, or null for none. Set
 *  it before the tower scene draws: changing it bumps {@link roomSheetGeneration},
 *  which the room signature carries, so a live scene repaints its rooms at
 *  its next reconcile. */
export function setRoomSheet(sheet: RoomSheet | null): void {
  if (sheet === active) return;
  active = sheet;
  generation++;
}

/** The registered sheet, or null. */
export function roomSheet(): RoomSheet | null {
  return active;
}

/** How many times the sheet has changed; 0 while none was ever set, so the
 *  web's signatures stay as they are. */
export function roomSheetGeneration(): number {
  return generation;
}

const warned = new Set<string>();

/** The placeholder for a claimed room with no frame: magenta and black
 *  stripes, impossible to mistake for art. */
function placeholder(ctx: CanvasRenderingContext2D, u: RenderUnit, dx: number, dy: number, w: number, h: number) {
  ctx.fillStyle = "#FF00FF";
  ctx.fillRect(dx, dy, w, h);
  ctx.fillStyle = "#000000";
  for (let i = -h; i < w; i += 8) {
    for (let j = 0; j < h; j++) ctx.fillRect(dx + i + j, dy + j, 3, 1);
  }
  const key = `${u.kind}|${u.subtype ?? ""}|${u.state}`;
  if (!warned.has(key)) {
    warned.add(key);
    console.error(`room sheet: no frame for ${key}`);
  }
}

/** Draw a settled room from `sheet` into `d.ctx`, already clipped to the
 *  room's rect. False when the sheet does not claim the room. */
export function paintSheetRoom(
  d: DrawCtx,
  sheet: RoomSheet,
  u: RenderUnit,
  dx: number,
  dy: number,
  w: number,
  h: number,
): boolean {
  const scene: RoomSheetScene = {
    lit: d.lit,
    open: hasBusinessHours(u.kind) ? isOpenAt(u.kind, d.hour) : null,
    lateNight: LATE_NIGHT_KINDS.has(u.kind) && isLateHour(d.hour),
    pick: (axis, n) => geoVariant(u, axis, n),
  };
  const r = sheet.room(u, scene);
  if (r === undefined) return false;
  const ctx = d.ctx;
  const page = r && sheet.pages[r.base.page];
  if (!r || !page) {
    placeholder(ctx, u, dx, dy, w, h);
    return true;
  }
  const b = r.base;
  ctx.save();
  if (r.mirror) {
    ctx.translate(2 * dx + w, 0);
    ctx.scale(-1, 1);
  }
  if (r.repeat) {
    const off = (((u.x * TILE) % b.w) + b.w) % b.w;
    for (let x = -off; x < w; x += b.w) ctx.drawImage(page, b.x, b.y, b.w, b.h, dx + x, dy, b.w, h);
  } else {
    ctx.drawImage(page, b.x, b.y, b.w, b.h, dx, dy, w, h);
  }
  const sx = r.repeat ? 1 : w / b.w;
  const sy = h / b.h;
  for (const L of r.layers ?? []) {
    const p = sheet.pages[L.rect.page];
    if (!p) continue;
    const { x, y, w: lw, h: lh } = L.rect;
    ctx.drawImage(p, x, y, lw, lh, dx + L.dx * sx, dy + L.dy * sy, lw * sx, lh * sy);
  }
  ctx.restore();
  return true;
}
