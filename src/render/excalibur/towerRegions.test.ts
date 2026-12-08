import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dropRegionUnit, drainRegions, markRegionUnit, type RegionRec } from "./towerRegions";
import { RegionCanvas } from "./regionCanvas";
import { regionRect, regionsOf } from "../regionGrid";
import { FLOOR, TILE } from "../scale";
import type { RenderUnit } from "../renderModel";
import type { TowerEngine } from "./TowerEngine";
import { roomSignature, type RoomSigScene } from "./roomSignature";

// Each room paints as one recorded op, so a test reads which rooms a repaint
// drew, where, and in what order against the clears.
vi.mock("../regionPaint", () => ({
  paintSettledUnit: vi.fn((d: { ctx: { ops: unknown[] } }, u: RenderUnit, x: number, y: number) =>
    d.ctx.ops.push(["paint", u.id, x, y]),
  ),
}));
vi.mock("../towerSource", async (real) => ({
  ...(await real<typeof import("../towerSource")>()),
  towerCatalog: () => ({ rules: {} }),
  towerRules: () => ({ isPresent: () => true }),
}));
vi.mock("../catalogIndex", async (real) => ({
  ...(await real<typeof import("../catalogIndex")>()),
  catalogFacility: () => ({ floors: 1 }),
}));

type Op = [string, ...number[]];
interface RecordingCtx {
  ops: Op[];
}

/** A 2D context that records clears and paints, and ignores the rest. */
function recordingCtx(): RecordingCtx {
  const ctx = {
    ops: [] as Op[],
    clearRect: (x: number, y: number, w: number, h: number) => ctx.ops.push(["clear", x, y, w, h]),
  };
  return new Proxy(ctx as Record<string | symbol, unknown>, {
    get: (t, p) => (p in t ? t[p] : () => undefined),
    set: (t, p, v) => ((t[p] = v), true),
  }) as unknown as RecordingCtx;
}

const ctxs: RecordingCtx[] = [];
const canvases: Record<string, unknown>[] = [];
const realCreate = document.createElement.bind(document);
vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
  if (tag !== "canvas") return realCreate(tag);
  const ctx = recordingCtx();
  ctxs.push(ctx);
  const attrs: Record<string, string> = {};
  const listeners: Record<string, (() => void)[]> = {};
  const cnv = {
    width: 0,
    height: 0,
    getContext: () => ctx,
    setAttribute: (k: string, v: string) => (attrs[k] = v),
    getAttribute: (k: string) => attrs[k] ?? null,
    addEventListener: (type: string, fn: () => void) => (listeners[type] ??= []).push(fn),
    dispatch: (type: string) => listeners[type]?.forEach((fn) => fn()),
    attrs,
  };
  canvases.push(cnv);
  return cnv as unknown as HTMLCanvasElement;
}) as typeof document.createElement);
afterAll(() => {
  vi.restoreAllMocks();
});

/** Three one-floor rooms side by side on floor 2, all in one region. */
const ROOMS: RenderUnit[] = [
  { id: 1, kind: "office", floor: 2, x: 0, width: 9, state: "normal", occupants: 0 },
  { id: 2, kind: "office", floor: 2, x: 9, width: 9, state: "normal", occupants: 0 },
  { id: 3, kind: "office", floor: 2, x: 18, width: 9, state: "normal", occupants: 0 },
] as unknown as RenderUnit[];
const KEY = regionsOf(2, 0, 9, 1)[0];

function sceneWith(rooms: RenderUnit[]) {
  const units = new Map(rooms.map((u) => [u.id, u]));
  const engine = {
    sim: { tower: { getUnit: (id: number) => units.get(id) } },
    d: { hour: 9, lit: false },
    deadParking: new Set<number>(),
    roomSig: new Map<number, string>(),
    regions: new Map<number, RegionRec>(),
    regionUnits: new Map<number, number[]>(),
    regionDirty: new Set<number>(),
    engine: { add: vi.fn() },
    cam: { zoom: 1, pos: { x: 0, y: 0 } },
    viewWidth: 100_000,
    viewHeight: 100_000,
    worldX: (tile: number) => tile * TILE,
    worldYTop: (floor: number, h = 1) => -(floor + h - 1) * FLOOR,
  };
  return { engine: engine as unknown as TowerEngine, units };
}

/** Run the region's draw: paints what is flagged, then reports the ops. */
function draw(engine: TowerEngine, key = KEY): Op[] {
  const rec = engine.regions.get(key)!;
  const ctx = rec.cv.ctx as unknown as RecordingCtx;
  ctx.ops = [];
  rec.cv.paintIfDirty();
  return ctx.ops;
}

const at = (u: RenderUnit) => {
  const r = regionRect(KEY);
  return [u.x * TILE - r.x, -u.floor * FLOOR - r.y];
};

describe("region repaints", () => {
  beforeEach(() => {
    ctxs.length = 0;
    canvases.length = 0;
  });

  it("paints every room on a fresh region's first draw", () => {
    const { engine } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    const painted = draw(engine).filter((op) => op[0] === "paint");
    expect(painted.map((op) => op[1])).toEqual([1, 2, 3]);
    expect(painted[1].slice(2)).toEqual(at(ROOMS[1]));
  });

  it("repaints only the room whose look changed, over its own cleared rect", () => {
    const { engine } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    draw(engine);
    markRegionUnit(engine, ROOMS[1]);
    drainRegions(engine);
    const [x, y] = at(ROOMS[1]);
    expect(draw(engine)).toEqual([
      ["clear", x, y, 9 * TILE, FLOOR],
      ["clear", x, y, 9 * TILE, FLOOR],
      ["paint", 2, x, y],
    ]);
  });

  it("paints nothing until the queue flags the region", () => {
    const { engine } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    draw(engine);
    markRegionUnit(engine, ROOMS[0]);
    expect(draw(engine)).toEqual([]);
    expect(engine.regionDirty.has(KEY)).toBe(true);
    drainRegions(engine);
    expect(draw(engine).filter((op) => op[0] === "paint")).toEqual([["paint", 1, ...at(ROOMS[0])]]);
  });

  it("clears a room that left and paints nothing in its place", () => {
    const { engine, units } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    draw(engine);
    units.delete(3);
    dropRegionUnit(engine, 3, true);
    const [x, y] = at(ROOMS[2]);
    expect(draw(engine)).toEqual([["clear", x, y, 9 * TILE, FLOOR]]);
  });

  it("clears a room that left before painting the room that took its spot", () => {
    const { engine, units } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    draw(engine);
    // Room 4 is marked first, so a one-pass repaint would paint it and then
    // clear room 3's rect over it.
    const swapped = { ...ROOMS[2], id: 4 } as RenderUnit;
    units.set(4, swapped);
    markRegionUnit(engine, swapped);
    units.delete(3);
    dropRegionUnit(engine, 3, true);
    const ops = draw(engine);
    expect(ops.at(-1)).toEqual(["paint", 4, ...at(swapped)]);
    expect(ops.filter((op) => op[0] === "paint")).toHaveLength(1);
  });

  it("has the next sync mark a room again when it changed between the mark and the paint", () => {
    const { engine, units } = sceneWith(ROOMS);
    const scene: RoomSigScene = { hour: 9, lit: false, unchained: false, parkingUse: 0, recycleFill: 0 };
    for (const u of ROOMS) {
      markRegionUnit(engine, u);
      engine.roomSig.set(u.id, roomSignature(u, scene));
    }
    // Room 2 fills up after its sync recorded it empty, before the paint.
    units.set(2, { ...ROOMS[1], occupants: 4 } as RenderUnit);
    draw(engine);
    expect(engine.roomSig.has(2)).toBe(false);
    expect([...engine.roomSig.keys()]).toEqual([1, 3]);
  });

  it("repaints every room after the browser hands the canvas back blank", () => {
    const { engine } = sceneWith(ROOMS);
    for (const u of ROOMS) markRegionUnit(engine, u);
    draw(engine);
    markRegionUnit(engine, ROOMS[1]);
    const rec = engine.regions.get(KEY)!;
    (rec.cv.canvas as unknown as { dispatch(type: string): void }).dispatch("contextrestored");
    expect(engine.regionDirty.has(KEY)).toBe(true);
    drainRegions(engine);
    const ops = draw(engine);
    expect(
      ops
        .filter((op) => op[0] === "paint")
        .map((op) => op[1])
        .sort(),
    ).toEqual([1, 2, 3]);
    // Nothing is left over to clear: the blank canvas held no painted rects.
    expect(ops.filter((op) => op[0] === "clear")).toHaveLength(3);
  });

  it("empties out: the last room leaving kills the region", () => {
    const { engine } = sceneWith([ROOMS[0]]);
    markRegionUnit(engine, ROOMS[0]);
    const rec = engine.regions.get(KEY)!;
    const kill = vi.spyOn(rec.actor, "kill");
    dropRegionUnit(engine, 1, true);
    expect(kill).toHaveBeenCalled();
    expect(engine.regions.has(KEY)).toBe(false);
  });
});

describe("RegionCanvas", () => {
  it("paints on its first draw, then only after a flag, and asks for an upload each time", () => {
    const paint = vi.fn();
    const cv = new RegionCanvas(32, 16, paint);
    const el = canvases.at(-1) as { width: number; height: number; attrs: Record<string, string> };
    expect([el.width, el.height]).toEqual([32, 16]);
    const gfx = { drawImage: vi.fn() };
    const drawn = (cv as unknown as { _drawImage(g: unknown, x: number, y: number): void })._drawImage.bind(cv);
    drawn(gfx, 0, 0);
    expect(paint).toHaveBeenCalledTimes(1);
    expect(el.attrs.forceUpload).toBe("true");
    delete el.attrs.forceUpload;
    drawn(gfx, 0, 0);
    expect(paint).toHaveBeenCalledTimes(1);
    expect(el.attrs.forceUpload).toBeUndefined();
    cv.flagDirty();
    drawn(gfx, 0, 0);
    expect(paint).toHaveBeenCalledTimes(2);
    expect(el.attrs.forceUpload).toBe("true");
    expect(gfx.drawImage).toHaveBeenCalledTimes(3);
  });
});
