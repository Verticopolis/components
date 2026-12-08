import type { FacilityKind, RenderTransport } from "./renderModel";
import { afterEach, describe, expect, it, vi } from "vitest";
import { drawCar, drawCarFront, drawTransport } from "./sprites/transport";
import { canvasCabParts, cabParts } from "./excalibur/cabParts";
import { FLOOR } from "./scale";
import {
  setTransportSheet,
  transportSheet,
  transportSheetGeneration,
  type ShaftSheet,
  type TransportSheet,
} from "./transportSheet";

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

function shaft(kind: FacilityKind, over: Partial<RenderTransport> = {}): RenderTransport {
  return {
    id: 1,
    kind,
    x: 10,
    width: 4,
    bottom: 1,
    top: 3,
    cars: 1,
    carPositions: [1],
    carDir: [0],
    ...over,
  } as RenderTransport;
}

/** The draw log of one shaft or flight at (20, 30), as the tower bakes it. */
function art(t: RenderTransport, w = 40, winds = false): string[] {
  const { ctx, log } = spyCtx();
  drawTransport(ctx, t, 20, 30, w, FLOOR, winds);
  return log;
}

const rect = (x: number, y: number, w: number, h: number) => ({ page: 0, x, y, w, h });
const PIECES: ShaftSheet = {
  stop: rect(0, 0, 40, 45),
  pass: rect(40, 0, 40, 45),
  capTop: rect(80, 0, 40, 5),
  capBottom: rect(80, 10, 40, 5),
  cabBack: rect(120, 0, 40, 45),
  cabFront: rect(160, 0, 40, 45),
};
const FLIGHT = rect(200, 0, 80, 45);
const sheet: TransportSheet = {
  pages: [PAGE],
  shaft: (kind) => (kind === "elevatorStandard" ? PIECES : undefined),
  flight: (kind) => (kind === "stairs" ? FLIGHT : undefined),
};
const draws = (log: string[]) => log.filter((l) => l.startsWith("drawImage")).map((l) => l.slice(l.indexOf(":") + 1));

afterEach(() => setTransportSheet(null));

describe("with no transport sheet", () => {
  it("draws every shaft, flight and cab exactly as a sheet that claims nothing does", () => {
    expect(transportSheetGeneration()).toBe(0);
    const decline: TransportSheet = { pages: [PAGE], shaft: () => undefined, flight: () => undefined };
    const cases: [RenderTransport, number, boolean][] = [
      [shaft("elevatorStandard"), 40, false],
      [shaft("elevatorService"), 40, false],
      [shaft("elevatorExpress", { width: 6, top: 9, skipFloors: [4, 5] }), 60, false],
      [shaft("stairs", { width: 8, top: 2 }), 80, false],
      [shaft("stairs", { width: 8, top: 2 }), 80, true],
      [shaft("escalator", { width: 8, top: 2 }), 80, false],
      [shaft("escalator", { width: 8, top: 4 }), 80, false],
    ];
    for (const [t, w, winds] of cases) {
      setTransportSheet(null);
      const none = art(t, w, winds);
      setTransportSheet(decline);
      expect(art(t, w, winds), `${t.kind} ${t.top}`).toEqual(none);
    }
    for (const kind of ["elevatorStandard", "elevatorService", "elevatorExpress"] as const) {
      setTransportSheet(null);
      const a = spyCtx();
      drawCar(a.ctx, 3, 40, FLOOR, 2, "up", true, kind);
      setTransportSheet(decline);
      const b = spyCtx();
      drawCar(b.ctx, 3, 40, FLOOR, 2, "up", true, kind);
      expect(b.log, kind).toEqual(a.log);
    }
  });
});

describe("a registered transport sheet", () => {
  it("stacks a claimed shaft from its stop and pass floors under its two caps", () => {
    setTransportSheet(sheet);
    const t = shaft("elevatorStandard", { top: 3, bottom: 1, skipFloors: [2] });
    expect(draws(art(t))).toEqual([
      `["PAGE",0,0,40,45,20,30,40,45]`,
      `["PAGE",40,0,40,45,20,75,40,45]`,
      `["PAGE",0,0,40,45,20,120,40,45]`,
      `["PAGE",80,0,40,5,20,30,40,5]`,
      `["PAGE",80,10,40,5,20,160,40,5]`,
    ]);
    // Nothing procedural is drawn under it.
    expect(art(t).some((l) => l.startsWith("fillRect"))).toBe(false);
  });

  it("draws a straight one-story flight on the departure floor, and leaves winding or tall ones as they were", () => {
    setTransportSheet(sheet);
    expect(draws(art(shaft("stairs", { width: 8, top: 2 }), 80))).toEqual([`["PAGE",200,0,80,45,20,75,80,45]`]);
    for (const [t, winds] of [
      [shaft("stairs", { width: 8, top: 2 }), true],
      [shaft("stairs", { width: 8, top: 4 }), false],
      [shaft("escalator", { width: 8, top: 2 }), false],
    ] as const) {
      const withSheet = art(t, 80, winds);
      setTransportSheet(null);
      expect(withSheet, `${t.kind} ${t.top} ${winds}`).toEqual(art(t, 80, winds));
      setTransportSheet(sheet);
    }
  });

  it("falls back to the drawn shaft when a page is missing", () => {
    setTransportSheet({ ...sheet, pages: [] });
    const t = shaft("elevatorStandard");
    const missing = art(t);
    setTransportSheet(null);
    expect(missing).toEqual(art(t));
  });

  it("draws a claimed cab from the sheet and keeps the FULL bar and lantern over its front", () => {
    setTransportSheet(sheet);
    const plain = spyCtx();
    drawCarFront(plain.ctx, 40, FLOOR, "up", true, "elevatorStandard");
    expect(draws(plain.log)).toEqual([`["PAGE",160,0,40,45,0,0,40,45]`]);
    // The FULL bar and the lantern are the same calls a drawn front ends with.
    setTransportSheet(null);
    const drawn = spyCtx();
    drawCarFront(drawn.ctx, 40, FLOOR, "up", true, "elevatorStandard");
    const signals = (log: string[]) => log.slice(log.indexOf("fillStyle=#ff4d4d")).map((l) => l.replace(/#\d+:/, ":"));
    expect(signals(plain.log)).toEqual(signals(drawn.log));
    setTransportSheet(sheet);
    const car = spyCtx();
    drawCar(car.ctx, 3, 40, FLOOR, 0, null, false, "elevatorStandard");
    expect(draws(car.log)).toEqual([`["PAGE",120,0,40,45,0,0,40,45]`, `["PAGE",160,0,40,45,0,0,40,45]`]);
  });

  it("keys a claimed kind's cab front apart from the others", () => {
    const made = vi
      .spyOn(document, "createElement")
      .mockImplementation(() => ({ getContext: () => spyCtx().ctx }) as unknown as HTMLElement);
    setTransportSheet(sheet);
    const parts = canvasCabParts();
    const std = parts.front("elevatorStandard", 40, null, false);
    expect(parts.front("elevatorService", 40, null, false)).not.toBe(std);
    expect(parts.front("elevatorExpress", 40, null, false)).toBe(parts.front("elevatorService", 40, null, false));
    expect(made).toHaveBeenCalledTimes(2);
    vi.restoreAllMocks();
  });

  it("hands new cabs a fresh set of parts when the sheet changes", () => {
    const before = cabParts();
    expect(cabParts()).toBe(before);
    setTransportSheet(sheet);
    expect(transportSheet()).toBe(sheet);
    const after = cabParts();
    expect(after).not.toBe(before);
    expect(cabParts()).toBe(after);
  });
});
