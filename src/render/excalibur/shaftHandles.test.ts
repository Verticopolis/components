import { beforeEach, describe, expect, it, vi } from "vitest";
import { bindViewKinds } from "../../presentation/viewKinds";
import { catalogFor } from "../../tests/catalogFixture";
import { FLOOR, TILE } from "../scale";
import { BUFFER_PIT, MACHINE_ROOM, handlePixel, shaftHandleCanvas } from "../sprites/shaftHandle";
import { drawShaftHandles, handleAt, handlesOf, visibleHandles } from "./shaftHandles";
import { inputEng, ptr } from "./towerInputCamera.fixture";
import type { TowerEngine } from "./TowerEngine";

/**
 * The box above every elevator and the pit below it (#660): where they sit,
 * which ones a frame keeps, and how a press, a drag, a click and the mouse
 * over them reach the game, with no shaft selected first.
 */

const lift = (id: number, x: number, bottom: number, top: number, kind = "elevatorStandard", carDir = [0, 0]) => ({
  id,
  kind,
  x,
  width: 4,
  bottom,
  top,
  carDir,
});

/** A camera at zoom 1 with world (0, 0) at screen (0, 600). */
function view(transports: unknown[], over: Record<string, unknown> = {}): TowerEngine {
  return {
    cam: { zoom: 1 },
    viewWidth: 800,
    viewHeight: 600,
    worldToScreenX: (tile: number) => tile * TILE,
    worldToScreenY: (floor: number) => 600 - floor * FLOOR,
    sim: { tower: { transports } },
    ...over,
  } as unknown as TowerEngine;
}

// The baked art is recorded, not painted: the tests below read which handle asked for lit art.
vi.mock("../sprites/shaftHandle", async (real) => ({
  ...(await real<typeof import("../sprites/shaftHandle")>()),
  shaftHandleCanvas: vi.fn(() => ({})),
}));

beforeEach(() => bindViewKinds(catalogFor("modern")));

describe("where the handles sit", () => {
  it("puts the box on the shaft's top and the pit under its bottom, as wide as the shaft", () => {
    const e = view([]);
    const [room, pit] = handlesOf(e, lift(7, 10, 2, 5) as never);
    const shaftTop = 600 - 5 * FLOOR;
    const shaftBottom = shaftTop + 4 * FLOOR;
    expect(room).toMatchObject({ shaft: 7, end: "up" });
    expect(room.art.y + room.art.h).toBeCloseTo(shaftTop);
    expect(room.art.w).toBe(4 * TILE);
    expect(room.art.h / room.art.w).toBeCloseTo(MACHINE_ROOM.length / MACHINE_ROOM[0]!.length);
    expect(pit).toMatchObject({ shaft: 7, end: "down" });
    expect(pit.art.y).toBeCloseTo(shaftBottom);
    expect(pit.art.h / pit.art.w).toBeCloseTo(BUFFER_PIT.length / BUFFER_PIT[0]!.length);
  });

  it("reaches over the whole floor past each end, as wide as the shaft", () => {
    const e = view([]);
    const [room, pit] = handlesOf(e, lift(7, 10, 2, 5) as never);
    const shaftTop = 600 - 5 * FLOOR;
    const shaftBottom = shaftTop + 4 * FLOOR;
    expect(room.art.h).toBeLessThan(FLOOR);
    expect(room.reach).toEqual({ x: 10 * TILE, y: shaftTop - FLOOR, w: 4 * TILE, h: FLOOR });
    // The pit's finger-sized box is a little taller than the pit, so its reach starts just above it.
    expect(pit.reach.y).toBeLessThanOrEqual(shaftBottom);
    expect(pit.reach.y + pit.reach.h).toBe(shaftBottom + FLOOR);
    expect([pit.reach.x, pit.reach.w]).toEqual([10 * TILE, 4 * TILE]);
    expect(handleAt([room], room.art.x + 2, shaftTop - FLOOR + 2)).toBeNull();
    expect(handleAt([room], room.art.x + 2, shaftTop - FLOOR + 2, "reach")).toMatchObject({ shaft: 7, end: "up" });
  });

  it("keeps the finger-sized box inside the reach when zoomed far out", () => {
    const e = view([], { cam: { zoom: 0.2 } });
    const [room] = handlesOf(e, lift(1, 0, 1, 3) as never);
    const r = room.reach;
    expect(r.x).toBeLessThanOrEqual(room.hit.x);
    expect(r.y).toBeLessThanOrEqual(room.hit.y);
    expect(r.x + r.w).toBeGreaterThanOrEqual(room.hit.x + room.hit.w);
    expect(r.y + r.h).toBeGreaterThanOrEqual(room.hit.y + room.hit.h);
  });

  it("keeps a finger-sized hit box when the camera zooms far out", () => {
    const e = view([], { cam: { zoom: 0.2 } });
    const [room] = handlesOf(e, lift(1, 0, 1, 3) as never);
    expect(room.art.h).toBeLessThan(14);
    expect([room.hit.w, room.hit.h]).toEqual([14, 14]);
    expect(room.hit.x + room.hit.w / 2).toBeCloseTo(room.art.x + room.art.w / 2);
  });

  it("gives elevators handles, and stairs, escalators and off-screen shafts none", () => {
    const e = view([lift(1, 10, 2, 5), lift(2, 20, 2, 5, "escalator"), lift(3, 500, 2, 5)]);
    expect(visibleHandles(e).map((h) => [h.shaft, h.end])).toEqual([
      [1, "up"],
      [1, "down"],
    ]);
  });

  it("lights the lamp only while a car of the shaft moves", () => {
    const e = view([]);
    expect(handlesOf(e, lift(1, 0, 1, 3) as never)[0].running).toBe(false);
    expect(handlesOf(e, lift(1, 0, 1, 3, "elevatorStandard", [0, -1]) as never)[0].running).toBe(true);
  });

  it("finds the handle under a point, and nothing beside it", () => {
    const e = view([lift(1, 10, 2, 5)]);
    const hs = visibleHandles(e);
    const pit = hs[1]!.art;
    expect(handleAt(hs, pit.x + 2, pit.y + 2)).toMatchObject({ shaft: 1, end: "down" });
    expect(handleAt(hs, pit.x - 20, pit.y + 2)).toBeNull();
  });
});

describe("the art", () => {
  it("lights brass under the mouse and keeps the dark outline", () => {
    const brass = MACHINE_ROOM[11]!.indexOf("b");
    expect(handlePixel(MACHINE_ROOM, brass, 11, false)).toBe("rgb(206,163,100)");
    expect(handlePixel(MACHINE_ROOM, brass, 11, true)).toBe("rgb(218,186,139)");
    expect(handlePixel(MACHINE_ROOM, 0, 9, true)).toBe("rgb(25,10,1)");
    expect(handlePixel(MACHINE_ROOM, 0, 0, false)).toBeNull();
  });

  it("glows the crown's lamp while the shaft runs", () => {
    const lamp = MACHINE_ROOM[2]!.indexOf("g");
    expect(handlePixel(MACHINE_ROOM, lamp, 2, false)).toBe("rgb(120,92,52)");
    expect(handlePixel(MACHINE_ROOM, lamp, 2, false, true)).toBe("rgb(255,236,160)");
  });
});

describe("drawing the handles", () => {
  const ctx = () => ({ save: vi.fn(), restore: vi.fn(), drawImage: vi.fn() }) as unknown as CanvasRenderingContext2D;
  const lit = () => vi.mocked(shaftHandleCanvas).mock.calls.map(([part, on]) => `${part}:${on}`);
  beforeEach(() => vi.mocked(shaftHandleCanvas).mockClear());

  it("lights the handle under the mouse and leaves the other end dark", () => {
    const e = view([lift(9, 10, 2, 5)], { shaftHandles: true, arrowDrag: null, handleHover: { shaft: 9, end: "up" } });
    drawShaftHandles(e, ctx());
    expect(lit()).toEqual(["top:true", "pit:false"]);
  });

  it("keeps the dragged handle lit wherever the mouse is", () => {
    const e = view([lift(9, 10, 2, 5)], {
      shaftHandles: true,
      arrowDrag: { shaft: 9, end: "down" },
      handleHover: { shaft: 9, end: "up" },
    });
    drawShaftHandles(e, ctx());
    expect(lit()).toEqual(["top:false", "pit:true"]);
  });
});

describe("dragging a handle", () => {
  const hit = (shaft: number, end: "up" | "down") => ({
    shaft,
    end,
    art: { x: 380, y: 280, w: 40, h: 40 },
    hit: { x: 380, y: 280, w: 40, h: 40 },
    reach: { x: 380, y: 200, w: 40, h: 120 },
    running: false,
  });
  const shafts = (alive: boolean) => ({
    tower: {
      getTransport: (id: number) => (alive && id === 9 ? { top: 20, bottom: 4 } : undefined),
      unitAt: () => undefined,
    },
  });

  it("drags an unselected elevator's end, naming the shaft to the game", () => {
    const { e, handlers } = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "down")],
      selectedId: 3,
      sim: shafts(true),
    });
    handlers.down(ptr({ sx: 400, sy: 300 }));
    expect(e.arrowDrag).toEqual({ end: "down", shaft: 9 });
    handlers.move(ptr({ sx: 400, sy: 300 + 3 * FLOOR }));
    expect(e.onExtendTo, "three floors down from the pit at 4").toHaveBeenLastCalledWith("down", 1, 9);
    expect(e.onExtendEnd).not.toHaveBeenCalled();
  });

  it("grows the shaft a floor on a click", () => {
    const { e, handlers } = inputEng({ shaftHandles: true, handleHit: [hit(9, "up")], sim: shafts(true) });
    handlers.down(ptr({ sx: 400, sy: 300 }));
    handlers.up(ptr({ sx: 400, sy: 300 }));
    expect(e.onExtendTo).toHaveBeenCalledWith("up", 21, 9);
    expect(e.onExtendEnd).toHaveBeenCalledTimes(1);
  });

  it("ends the drag when its shaft is gone", () => {
    const { e, handlers } = inputEng({ shaftHandles: true, handleHit: [hit(9, "up")], sim: shafts(true) });
    handlers.down(ptr({ sx: 400, sy: 300 }));
    e.sim = shafts(false);
    handlers.move(ptr({ sx: 400, sy: 250 }));
    expect(e.onExtendTo).not.toHaveBeenCalled();
    expect(e.onExtendEnd).toHaveBeenCalledTimes(1);
    expect(e.arrowDrag).toBeNull();
  });

  it("is not there while the handles are off", () => {
    const { e, handlers } = inputEng({ handleHit: [hit(9, "up")], sim: shafts(true) });
    handlers.down(ptr({ sx: 400, sy: 300 }));
    expect(e.arrowDrag).toBeNull();
    expect(e.gesture).toBe("pan");
  });

  it("lets an armed build or bulldoze tool have the press, the drag and the hover", () => {
    const canvas = { style: { cursor: "" } };
    const { e, handlers } = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "up")],
      sim: shafts(true),
      classifyDown: () => "action",
    });
    e.engine.canvas = canvas;
    handlers.move(ptr({ sx: 400, sy: 300 }));
    expect([e.handleHover, canvas.style.cursor]).toEqual([null, ""]);
    handlers.down(ptr({ sx: 400, sy: 300 }));
    expect(e.arrowDrag).toBeNull();
    expect(e.gesture).toBe("action");
    expect(e.onActionDown).toHaveBeenCalledTimes(1);
    handlers.up(ptr({ sx: 400, sy: 300 }));
    expect(e.onExtendTo).not.toHaveBeenCalled();
  });

  it("lets the game hand an armed tool's press over a handle to the handle", () => {
    const canvas = { style: { cursor: "" } };
    const beats = vi.fn((shaft: number) => shaft === 9);
    const { e, handlers } = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "up")],
      sim: shafts(true),
      classifyDown: () => "action",
      handleBeatsTool: beats,
    });
    e.engine.canvas = canvas;
    handlers.move(ptr({ sx: 400, sy: 300 }));
    expect([e.handleHover, canvas.style.cursor]).toEqual([{ shaft: 9, end: "up" }, "ns-resize"]);
    handlers.down(ptr({ sx: 400, sy: 300 }));
    expect(e.arrowDrag).toEqual({ end: "up", shaft: 9 });
    expect(e.onActionDown).not.toHaveBeenCalled();
    expect(beats).toHaveBeenLastCalledWith(9);
    beats.mockReturnValue(false);
    handlers.up(ptr({ sx: 400, sy: 300 }));
    handlers.down(ptr({ sx: 400, sy: 300 }));
    expect(e.onActionDown).toHaveBeenCalledTimes(1);
  });

  it("hands a press above the box to the handle when the game lets the tool grow shafts", () => {
    const beats = vi.fn(() => true);
    const { e, handlers } = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "up")],
      sim: shafts(true),
      classifyDown: () => "action",
      handleBeatsTool: beats,
    });
    handlers.down(ptr({ sx: 400, sy: 230 }));
    expect(e.arrowDrag).toEqual({ end: "up", shaft: 9 });
    expect(e.onActionDown).not.toHaveBeenCalled();
  });

  it("leaves a press above the box to a tool the game does not let grow shafts, and to a plain click", () => {
    const armed = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "up")],
      sim: shafts(true),
      classifyDown: () => "action",
      handleBeatsTool: () => false,
    });
    armed.handlers.down(ptr({ sx: 400, sy: 230 }));
    expect(armed.e.arrowDrag).toBeNull();
    expect(armed.e.onActionDown).toHaveBeenCalledTimes(1);
    const plain = inputEng({ shaftHandles: true, handleHit: [hit(9, "up")], sim: shafts(true) });
    plain.handlers.down(ptr({ sx: 400, sy: 230 }));
    expect(plain.e.arrowDrag).toBeNull();
  });

  it("leaves a touch on a handle to a tool that pans on touch but acts on a mouse click", () => {
    const { e, handlers } = inputEng({
      shaftHandles: true,
      handleHit: [hit(9, "up")],
      sim: shafts(true),
      classifyDown: (_button: number, touch: boolean) => (touch ? "pan" : "action"),
    });
    handlers.down(ptr({ sx: 400, sy: 300, touch: true }));
    expect(e.arrowDrag).toBeNull();
    expect(e.gesture).toBe("pan");
  });

  it("lights the handle under the mouse with the resize pointer, and lets go off it", () => {
    const canvas = { style: { cursor: "" } };
    const { e, handlers } = inputEng({ shaftHandles: true, handleHit: [hit(9, "up")], sim: shafts(true) });
    e.engine.canvas = canvas;
    handlers.move(ptr({ sx: 400, sy: 300 }));
    expect([e.handleHover, canvas.style.cursor]).toEqual([{ shaft: 9, end: "up" }, "ns-resize"]);
    handlers.move(ptr({ sx: 100, sy: 100 }));
    expect([e.handleHover, canvas.style.cursor]).toEqual([null, ""]);
    expect(e.onHover).toHaveBeenCalledTimes(2);
  });
});
