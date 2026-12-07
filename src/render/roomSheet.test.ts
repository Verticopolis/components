import type { FacilityKind, RenderUnit, UnitState } from "./renderModel";
import { afterEach, describe, expect, it, vi } from "vitest";
import { kindFacts, kindKeys } from "../tests/catalogKinds";
import { paintSettledUnit } from "./regionPaint";
import { roomSignature, type RoomSigScene } from "./excalibur/roomSignature";
import { FLOOR, TILE } from "./scale";
import type { DrawCtx } from "./sprites";
import { roomSheet, roomSheetGeneration, setRoomSheet, type RoomSheet, type RoomSheetScene } from "./roomSheet";

/** A recording 2D-context stand-in: every call and style set is logged, and
 *  any method the room art reaches for exists. */
function spyCtx(): { ctx: CanvasRenderingContext2D; log: string[] } {
  const log: string[] = [];
  let objects = 0;
  const state: Record<string | symbol, unknown> = {
    globalAlpha: 1,
    lineWidth: 1,
    font: "10px sans-serif",
    fillStyle: "#000000",
    strokeStyle: "#000000",
    textAlign: "start",
    textBaseline: "alphabetic",
    canvas: { width: 0, height: 0 },
  };
  const ctx = new Proxy(state, {
    get(target, p) {
      if (p in target) return target[p];
      if (typeof p === "symbol" || p === "then") return undefined;
      return (...a: unknown[]) => {
        const id = objects++;
        log.push(`${String(p)}#${id}:${JSON.stringify(a, (_k, v: unknown) => (v === PAGE ? "PAGE" : v))}`);
        return { id, width: 0, addColorStop: (...s: unknown[]) => log.push(`stop#${id}:${JSON.stringify(s)}`) };
      };
    },
    set(target, p, v) {
      target[p] = v;
      log.push(`${String(p)}=${typeof v === "object" && v !== null && "id" in v ? `#${String(v.id)}` : String(v)}`);
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, log };
}

/** A page image the log names "PAGE". */
const PAGE = { width: 512, height: 512 } as unknown as CanvasImageSource;

let nextId = 1;
function unit(kind: FacilityKind, over: Partial<RenderUnit> = {}): RenderUnit {
  return {
    id: nextId++,
    kind,
    floor: 10,
    x: 20,
    width: kindFacts(kind).width,
    state: "occupied",
    satisfaction: 0.8,
    occupants: 3,
    ...over,
  } as RenderUnit;
}

/** The draw log of one settled room, baked the way the region compositor does. */
function art(u: RenderUnit, hour = 12, lit = false): string[] {
  const { ctx, log } = spyCtx();
  const d: DrawCtx = { ctx, lit, anim: 0, hour, staffed: true, parkingUse: 0, recycleFill: 0 };
  paintSettledUnit(d, u, 30, 90, u.width * TILE, kindFacts(u.kind).floors * FLOOR, false);
  return log;
}

const STATES: UnitState[] = ["empty", "occupied", "asleep", "dirty", "closed", "gutted"];

afterEach(() => setRoomSheet(null));

describe("with no room sheet", () => {
  it("leaves every room signature in its old shape", () => {
    // Nothing in this file has registered a sheet yet.
    expect(roomSheetGeneration()).toBe(0);
    const scene: RoomSigScene = { hour: 12, lit: true, unchained: false, parkingUse: 0, recycleFill: 0 };
    expect(roomSignature(unit("office", { occupants: 4 }), scene)).toBe("occupied:1:9:4:0::");
  });

  it("draws every kind and state exactly as a sheet that claims nothing does", () => {
    const decline: RoomSheet = { pages: [PAGE], room: () => undefined };
    for (const kind of kindKeys()) {
      for (const state of STATES) {
        const u = unit(kind, { state, id: 7 });
        setRoomSheet(null);
        const none = art(u);
        setRoomSheet(decline);
        expect(art(u), `${kind} ${state}`).toEqual(none);
      }
    }
  });
});

describe("a registered room sheet", () => {
  const frame = { page: 0, x: 100, y: 50, w: 90, h: 45 };

  it("draws a claimed room from its page, stretched to the room, with its layers", () => {
    setRoomSheet({
      pages: [PAGE],
      room: () => ({ base: frame, layers: [{ rect: { page: 0, x: 4, y: 6, w: 7, h: 9 }, dx: 21, dy: 20 }] }),
    });
    const log = art(unit("office", { width: 9 }));
    const draws = log.filter((l) => l.startsWith("drawImage"));
    expect(draws).toHaveLength(2);
    expect(draws[0]).toContain(`:["PAGE",100,50,90,45,30,90,90,45]`);
    expect(draws[1]).toContain(`:["PAGE",4,6,7,9,51,110,7,9]`);
    // Clipped to the room and restored, like every settled room.
    expect(log.some((l) => l.startsWith("clip"))).toBe(true);
    expect(log.at(-1)).toMatch(/^restore/);
  });

  it("mirrors a room inside its own rect", () => {
    setRoomSheet({ pages: [PAGE], room: () => ({ base: frame, mirror: true }) });
    const log = art(unit("office", { width: 9 }));
    expect(log.find((l) => l.startsWith("translate"))).toContain(":[150,0]");
    expect(log.find((l) => l.startsWith("scale"))).toContain(":[-1,1]");
  });

  it("keeps the dead-parking mark over a claimed space, outside the mirror", () => {
    const mark = (sheet: RoomSheet | null) => {
      setRoomSheet(sheet);
      const { ctx, log } = spyCtx();
      const d: DrawCtx = { ctx, lit: false, anim: 0, hour: 12, staffed: true, parkingUse: 0, recycleFill: 0 };
      const u = unit("parking", { width: 4 });
      paintSettledUnit(d, u, 30, 90, u.width * TILE, FLOOR, true);
      return log;
    };
    const bare = (log: string[]) => log.map((l) => l.replace(/#\d+/, ""));
    const plain = bare(mark(null));
    const sheetLog = bare(mark({ pages: [PAGE], room: () => ({ base: frame, mirror: true }) }));
    // The mark is the last path drawn, the same with a sheet as without one.
    const xMark = plain.slice(plain.lastIndexOf("beginPath:[]"), -1);
    expect(xMark.some((l) => l.startsWith("lineTo"))).toBe(true);
    expect(sheetLog.slice(-1 - xMark.length, -1)).toEqual(xMark);
    // and it is drawn after the mirror is undone.
    const start = sheetLog.length - 1 - xMark.length;
    expect(sheetLog.slice(sheetLog.lastIndexOf("scale:[-1,1]"), start)).toContain("restore:[]");
  });

  it("repeats a lobby tile lined up with the tower's columns", () => {
    setRoomSheet({ pages: [PAGE], room: () => ({ base: { page: 0, x: 0, y: 0, w: 20, h: 45 }, repeat: true }) });
    const odd = art(unit("lobby", { width: 5, x: 3 })).filter((l) => l.startsWith("drawImage"));
    // Column 3 sits 10 px into the 20 px tile, so the first copy starts 10 px left.
    expect(odd.map((l) => JSON.parse(l.slice(l.indexOf(":") + 1))[5])).toEqual([20, 40, 60]);
  });

  it("draws a loud placeholder and logs once for a claimed room with no frame", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    setRoomSheet({ pages: [PAGE], room: () => null });
    const log = art(unit("hotelSingle", { state: "dirty" }));
    art(unit("hotelSingle", { state: "dirty" }));
    expect(log).toContain("fillStyle=#FF00FF");
    expect(log.some((l) => l.startsWith("drawImage"))).toBe(false);
    expect(err).toHaveBeenCalledTimes(1);
    expect(err.mock.calls[0][0]).toContain("hotelSingle||dirty");
    err.mockRestore();
  });

  it("treats a frame on a page that is not loaded as missing", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    setRoomSheet({ pages: [], room: () => ({ base: frame }) });
    expect(art(unit("office", { state: "empty" }))).toContain("fillStyle=#FF00FF");
    err.mockRestore();
  });

  it("hands the sheet the scene the signature holds, and a stable pick", () => {
    const seen: RoomSheetScene[] = [];
    setRoomSheet({ pages: [PAGE], room: (_u, s) => (seen.push(s), undefined) });
    art(unit("restaurant"), 3, true);
    art(unit("condo"), 2, true);
    art(unit("office"), 10, false);
    expect(seen.map((s) => [s.lit, s.open, s.lateNight])).toEqual([
      [true, false, false],
      [true, null, true],
      [false, null, false],
    ]);
    const picks = Array.from({ length: 40 }, (_, i) => {
      art(unit("office", { x: i * 9 }));
      return seen.at(-1)!.pick(0, 4);
    });
    expect(new Set(picks).size).toBeGreaterThan(1);
    expect(picks.every((p) => p >= 0 && p < 4)).toBe(true);
    art(unit("office", { x: 18 }));
    expect(seen.at(-1)!.pick(0, 4)).toBe(picks[2]);
  });

  it("repaints every room when the sheet changes", () => {
    const scene: RoomSigScene = { hour: 12, lit: false, unchained: false, parkingUse: 0, recycleFill: 0 };
    const u = unit("office");
    const before = roomSignature(u, scene);
    setRoomSheet({ pages: [PAGE], room: () => undefined });
    expect(roomSheet()).not.toBeNull();
    const during = roomSignature(u, scene);
    setRoomSheet(null);
    expect(during).not.toBe(before);
    expect(roomSignature(u, scene)).not.toBe(during);
  });
});
