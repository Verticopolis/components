import { isElevatorKind } from "../../presentation/viewKinds";
import type { RenderTransport } from "../renderModel";
import { FLOOR, TILE } from "../scale";
import { BUFFER_PIT, MACHINE_ROOM, shaftHandleCanvas } from "../sprites/shaftHandle";
import type { ScreenRect } from "./towerInputCamera";
import type { TowerEngine } from "./TowerEngine";

/** One drag handle on screen: the machine room above a shaft ("up") or the
 *  buffer pit below it ("down"). */
export interface ShaftHandle {
  readonly shaft: number;
  readonly end: "up" | "down";
  /** Where the art draws. */
  readonly art: ScreenRect;
  /** Where a press takes it: the art, grown to a size a finger can hit. */
  readonly hit: ScreenRect;
  /** Where a press with a tool that grows shafts takes it: the hit box and
   *  the whole floor past the shaft's end, as wide as the shaft, so a press
   *  just above the box grows the shaft rather than starting a new one. */
  readonly reach: ScreenRect;
  /** A car of the shaft is moving: the box's lamp glows. */
  readonly running: boolean;
}

/** The smallest hit box, in screen px, however far the camera zooms out. */
const MIN_HIT = 14;

const TOP_ASPECT = MACHINE_ROOM.length / MACHINE_ROOM[0]!.length;
const PIT_ASPECT = BUFFER_PIT.length / BUFFER_PIT[0]!.length;

/** The smallest rectangle holding both. */
function union(a: ScreenRect, b: ScreenRect): ScreenRect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

function grown(r: ScreenRect): ScreenRect {
  const w = Math.max(r.w, MIN_HIT);
  const h = Math.max(r.h, MIN_HIT);
  return { x: r.x - (w - r.w) / 2, y: r.y - (h - r.h) / 2, w, h };
}

/** The two handles of one elevator shaft, sized to its width on screen. */
export function handlesOf(engine: TowerEngine, t: RenderTransport): [ShaftHandle, ShaftHandle] {
  const sx = engine.worldToScreenX(t.x);
  const sw = t.width * TILE * engine.cam.zoom;
  const top = engine.worldToScreenY(t.top);
  const bottom = top + (t.top - t.bottom + 1) * FLOOR * engine.cam.zoom;
  const roomH = sw * TOP_ASPECT;
  const pitH = sw * PIT_ASPECT;
  const room: ScreenRect = { x: sx, y: top - roomH, w: sw, h: roomH };
  const pit: ScreenRect = { x: sx, y: bottom, w: sw, h: pitH };
  const floorH = FLOOR * engine.cam.zoom;
  const above: ScreenRect = { x: sx, y: top - floorH, w: sw, h: floorH };
  const below: ScreenRect = { x: sx, y: bottom, w: sw, h: floorH };
  const running = t.carDir.some((d) => d !== 0);
  const roomHit = grown(room);
  const pitHit = grown(pit);
  return [
    { shaft: t.id, end: "up", art: room, hit: roomHit, reach: union(roomHit, above), running },
    { shaft: t.id, end: "down", art: pit, hit: pitHit, reach: union(pitHit, below), running },
  ];
}

function onScreen(engine: TowerEngine, r: ScreenRect): boolean {
  return r.x + r.w >= 0 && r.x <= engine.viewWidth && r.y + r.h >= 0 && r.y <= engine.viewHeight;
}

/** Every elevator's handles that are on screen, for this frame's drawing and
 *  the next press's hit test. */
export function visibleHandles(engine: TowerEngine): ShaftHandle[] {
  const out: ShaftHandle[] = [];
  const shafts = engine.sim.tower.elevators ?? engine.sim.tower.transports;
  for (const t of shafts) {
    if (!isElevatorKind(t.kind)) continue;
    for (const h of handlesOf(engine, t)) if (onScreen(engine, h.hit)) out.push(h);
  }
  return out;
}

/** The handle under a screen point, if any, by its hit box or (for a tool
 *  that grows shafts) its reach. A later handle wins a tie, as it draws on top. */
export function handleAt(
  handles: readonly ShaftHandle[],
  x: number,
  y: number,
  area: "hit" | "reach" = "hit",
): ShaftHandle | null {
  for (let i = handles.length - 1; i >= 0; i--) {
    const r = handles[i]![area];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return handles[i]!;
  }
  return null;
}

type HandleKey = { readonly shaft: number | null; readonly end: string } | null;
/** Whether two handles are the same end of the same shaft. */
export function sameHandle(a: HandleKey, b: HandleKey): boolean {
  return a !== null && b !== null && a.shaft !== null && a.shaft === b.shaft && a.end === b.end;
}

/** Draw every visible handle and keep them for the hit test. The handle under
 *  the mouse, or the one being dragged, draws lit; a running shaft's box
 *  lights its lamp. */
export function drawShaftHandles(engine: TowerEngine, ctx: CanvasRenderingContext2D): void {
  if (!engine.shaftHandles) {
    engine.handleHit = [];
    return;
  }
  engine.handleHit = visibleHandles(engine);
  const live = engine.arrowDrag ?? engine.handleHover;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const h of engine.handleHit) {
    const art = shaftHandleCanvas(h.end === "up" ? "top" : "pit", sameHandle(h, live), h.running);
    if (art) ctx.drawImage(art, Math.round(h.art.x), Math.round(h.art.y), Math.round(h.art.w), Math.round(h.art.h));
  }
  ctx.restore();
}
