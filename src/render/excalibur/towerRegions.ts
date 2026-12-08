import { catalogFacility } from "../catalogIndex";
import { towerCatalog, towerRules } from "../towerSource";
import type { RenderUnit } from "../renderModel";
import * as ex from "excalibur";
import { Z } from "../depthPlanes";
import { paintSettledUnit } from "../regionPaint";
import { shadeRoom, shadesRoom } from "../roomShading";
import { FLOOR, TILE } from "../scale";
import { regionRect, regionsOf } from "../regionGrid";
import { RegionCanvas } from "./regionCanvas";
import { roomSignature } from "./roomSignature";
import type { TowerEngine } from "./TowerEngine";

/**
 * Region composition for settled room units (CAP-2 of the mobile render-perf
 * spec; design and invariants in `region-design.md`). One kept canvas per
 * occupied region holds every settled unit whose footprint intersects it,
 * clipped to the unit rect at integer world offsets, so the room layer costs
 * the GPU a few dozen textures instead of one per unit. Animated rooms (fire,
 * construction) stay private per-unit actors owned by towerReconcile; their
 * region leaves the footprint unpainted, so nothing bakes under the flames.
 *
 * The load-bearing laws (I1-I4): a materialized region repaints in place
 * forever (never reallocates) until it empties or the scene is disposed;
 * repaints drain through a budgeted visible-first queue so no frame ever
 * rasterizes the whole tower (except a fresh canvas's first raster, which is
 * the load path); the draw closure reads live tower state at raster time, so
 * dirty marks coalesce, and a paint that finds a room changed since the sync
 * that marked it has the next sync mark it again.
 * A repaint redraws only the rooms marked since the region last painted
 * (`paintPending`): at top speed in a busy tower the occupant counts change
 * all the time, and redrawing every room of two regions each frame was most
 * of the frame. One honesty note on the budget: it bounds repaint FLAGS per frame, not
 * rasterizations. A flagged off-screen region defers its actual raster until
 * it scrolls into view, so a fast pan can raster several at once; per-unit
 * canvases behaved the same way, so this is no worse than what it replaced.
 */

/** Regions repainted per frame from the dirty queue. The upload micro-bench
 *  (spec memlog) showed budget 4 is free at this region size on the software
 *  venue; 2 keeps half that headroom for phone-class GPUs while the 17:00
 *  full-tower flip (~30-70 live regions) still settles in well under two
 *  top-speed sim-minutes. Same-frame exceptions bypass the queue: animated
 *  state transitions (no ghost, no hole) flag their regions directly. A
 *  repaint redraws only the region's rooms marked since its last paint. */
export const REGION_DRAIN_BUDGET = 2;

/** Where a room was last painted inside its region's canvas. */
interface PaintedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RegionRec {
  actor: ex.Actor;
  cv: RegionCanvas;
  /** Settled unit ids whose footprint intersects this region. */
  units: Set<number>;
  /** Unit ids to repaint (or, once they left, to clear) on the next paint. */
  pending: Set<number>;
  /** Each painted unit's rect in the canvas, so a repaint or a removal
   *  clears exactly what it drew. */
  painted: Map<number, PaintedRect>;
}

/** Repaint a region's pending units into its kept canvas: first clear every
 *  pending unit's old and new rect, then paint the ones still members, from
 *  live tower state (I3). Clearing everything before painting anything means
 *  a room that left and one that took its spot in the same batch never erase
 *  each other. Rooms never overlap and each paints clipped to its own rect,
 *  so the untouched rest of the canvas is still current. */
export function paintPending(engine: TowerEngine, key: number, rec: RegionRec, ctx: CanvasRenderingContext2D): void {
  if (rec.pending.size === 0) return;
  const r = regionRect(key);
  const catalog = towerCatalog(engine.sim);
  const shadedLook = catalog.rules.shadedLook;
  const { isPresent } = towerRules(engine.sim);
  const todo: { u: RenderUnit; rect: PaintedRect }[] = [];
  for (const id of rec.pending) {
    const old = rec.painted.get(id);
    if (old) {
      ctx.clearRect(old.x, old.y, old.w, old.h);
      rec.painted.delete(id);
    }
    if (!rec.units.has(id)) continue;
    const u = engine.sim.tower.getUnit(id);
    if (!u) continue;
    const hgt = catalogFacility(catalog, u.kind).floors;
    const rect = {
      x: engine.worldX(u.x) - r.x,
      y: engine.worldYTop(u.floor, hgt) - r.y,
      w: u.width * TILE,
      h: hgt * FLOOR,
    };
    ctx.clearRect(rect.x, rect.y, rect.w, rect.h);
    todo.push({ u, rect });
  }
  rec.pending.clear();
  engine.d.ctx = ctx;
  for (const { u, rect } of todo) {
    // paintSettledUnit clips to the room's rect: one sprite painting a pixel
    // past its rect would bleed onto a neighbor in the shared canvas.
    paintSettledUnit(engine.d, u, rect.x, rect.y, rect.w, rect.h, engine.deadParking.has(u.id));
    // Modern lights its rooms from the upper left (web only: the shared
    // sprite, and so the native atlas, stays flat).
    if (shadesRoom(shadedLook, u, isPresent)) shadeRoom(ctx, rect.x, rect.y, rect.w, rect.h);
    rec.painted.set(u.id, rect);
    forgetIfMoved(engine, u);
  }
}

/** A queued repaint can run frames after the sync that marked it, and it
 *  paints live state, which may have moved on since. When what was painted
 *  is not what the sync recorded, forget the recorded signature so the next
 *  sync marks the room again: otherwise a room that changes back to the
 *  recorded look would keep the newer pixels for good. The signature is
 *  built from the inputs the paint just read (the frame's lighting and hour,
 *  the dead-parking set), so it describes the pixels on the canvas. */
function forgetIfMoved(engine: TowerEngine, u: RenderUnit): void {
  const d = engine.d;
  const painted = roomSignature(u, {
    hour: d.hour,
    lit: d.lit,
    unchained: engine.deadParking.has(u.id),
    parkingUse: d.parkingUse ?? 0,
    recycleFill: d.recycleFill ?? 0,
  });
  if (engine.roomSig.get(u.id) !== painted) engine.roomSig.delete(u.id);
}

/** Materialize a region: an anchor actor at the region's world rect and a
 *  kept canvas that paints its pending units LIVE (I3). A fresh canvas
 *  paints on its first draw, which is how initial load fills the tower
 *  without touching the drain budget. */
function materialize(engine: TowerEngine, key: number): RegionRec {
  const r = regionRect(key);
  const rec = {
    units: new Set<number>(),
    pending: new Set<number>(),
    painted: new Map<number, PaintedRect>(),
  } as RegionRec;
  rec.cv = new RegionCanvas(r.w, r.h, (ctx) => paintPending(engine, key, rec, ctx));
  // A browser can drop an accelerated 2D canvas's backing store (a GPU reset,
  // memory pressure) and hand it back blank. The texture keeps the old pixels
  // until the next upload, so queue a repaint of every member room.
  rec.cv.canvas.addEventListener("contextrestored", () => {
    if (engine.regions.get(key) !== rec) return;
    rec.painted.clear();
    for (const id of rec.units) rec.pending.add(id);
    engine.regionDirty.add(key);
  });
  rec.actor = new ex.Actor({ pos: ex.vec(r.x, r.y), width: r.w, height: r.h, anchor: ex.vec(0, 0), z: Z.room });
  rec.actor.graphics.use(rec.cv);
  engine.engine.add(rec.actor);
  engine.regions.set(key, rec);
  return rec;
}

/** Ensure the unit is a member of its footprint's regions (idempotent) and
 *  schedule a repaint: queued by default, immediate when `sameFrame` (an
 *  extinguished fire must not leave a one-frame hole). Membership recomputes
 *  from the live footprint on every call: no simulation path moves or resizes a
 *  placed unit today, but a footprint that silently outgrew its cached
 *  regions would render a permanent hole, so the four divisions are cheap
 *  insurance (the old per-unit bake kept a width guard for the same reason). */
export function markRegionUnit(engine: TowerEngine, u: RenderUnit, sameFrame = false): void {
  const fresh = regionsOf(u.floor, u.x, u.width, catalogFacility(towerCatalog(engine.sim), u.kind).floors);
  const cached = engine.regionUnits.get(u.id);
  let keys = cached;
  if (!keys || keys.length !== fresh.length || keys.some((k, i) => k !== fresh[i])) {
    if (cached) dropRegionUnit(engine, u.id, sameFrame);
    keys = fresh;
    engine.regionUnits.set(u.id, keys);
    for (const k of keys) (engine.regions.get(k) ?? materialize(engine, k)).units.add(u.id);
  }
  for (const k of keys) {
    engine.regions.get(k)?.pending.add(u.id);
    if (sameFrame) {
      engine.regions.get(k)?.cv.flagDirty();
      engine.regionDirty.delete(k);
    } else engine.regionDirty.add(k);
  }
}

/** Remove a unit from its regions: an emptied region evicts (actor killed,
 *  texture freed); a survivor repaints, immediately when `sameFrame` (a room
 *  catching fire must not keep its baked ghost under the flames). */
export function dropRegionUnit(engine: TowerEngine, id: number, sameFrame = false): void {
  const keys = engine.regionUnits.get(id);
  if (!keys) return;
  engine.regionUnits.delete(id);
  for (const k of keys) {
    const rec = engine.regions.get(k);
    if (!rec) continue;
    rec.units.delete(id);
    rec.pending.add(id);
    if (rec.units.size === 0) {
      rec.actor.kill();
      engine.regions.delete(k);
      engine.regionDirty.delete(k);
    } else if (sameFrame) {
      rec.cv.flagDirty();
      engine.regionDirty.delete(k);
    } else engine.regionDirty.add(k);
  }
}

/** Per-frame drain (I2): repaint at most {@link REGION_DRAIN_BUDGET} dirty
 *  regions, on-screen ones first, so a full-tower invalidation (the 17:00
 *  lit flip) spreads over frames instead of stacking into one. */
export function drainRegions(engine: TowerEngine): void {
  if (engine.regionDirty.size === 0) return;
  const z = engine.cam.zoom;
  const cx = engine.cam.pos.x;
  const cy = engine.cam.pos.y;
  const hw = engine.viewWidth / 2 / z;
  const hh = engine.viewHeight / 2 / z;
  const visible = (k: number): boolean => {
    const r = regionRect(k);
    return r.x < cx + hw && r.x + r.w > cx - hw && r.y < cy + hh && r.y + r.h > cy - hh;
  };
  // Single pass, no sort: take visible regions first, remember the first few
  // offscreen ones as fallback so the budget is always spent when work exists.
  const picks: number[] = [];
  const offscreen: number[] = [];
  for (const k of engine.regionDirty) {
    if (visible(k)) {
      picks.push(k);
      if (picks.length === REGION_DRAIN_BUDGET) break;
    } else if (offscreen.length < REGION_DRAIN_BUDGET) offscreen.push(k);
  }
  for (const k of offscreen) {
    if (picks.length === REGION_DRAIN_BUDGET) break;
    picks.push(k);
  }
  for (const k of picks) {
    engine.regionDirty.delete(k);
    engine.regions.get(k)?.cv.flagDirty();
  }
}

/** Repaint every dirty region NOW: the initial-load exception to I2, called
 *  by runSceneSync right after the boot / save-load bake. Every region there
 *  is freshly materialized and rasters on its first draw regardless, so this
 *  is really a queue clear: it stops the budgeted drain from re-uploading
 *  ~20 frames of already-correct regions after every load. */
export function drainAllRegions(engine: TowerEngine): void {
  for (const k of engine.regionDirty) engine.regions.get(k)?.cv.flagDirty();
  engine.regionDirty.clear();
}

/** Scene teardown (setSim / dispose): kill the region actors and clear every
 *  map, so nothing can repaint against a swapped-out tower. */
export function disposeRegions(engine: TowerEngine): void {
  for (const rec of engine.regions.values()) rec.actor.kill();
  engine.regions.clear();
  engine.regionUnits.clear();
  engine.regionDirty.clear();
  engine.deadParking.clear();
}
