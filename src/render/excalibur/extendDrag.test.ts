import { describe, expect, it } from "vitest";
import { FLOOR } from "../scale";
import { inputEng, ptr } from "./towerInputCamera.fixture";

/**
 * A drag on an elevator's box or pit moves that end as many floors as the
 * pointer moves, wherever on the handle the press took hold; a press that
 * never drags grows the shaft one floor.
 *
 * The fixture's camera puts floor f's top edge at screen y 1300 - 45 f, so a
 * shaft from floor 16 to floor 20 has its box in floor 21's band (y 355 to
 * 400) and its pit in floor 15's band (y 625 to 670).
 */

const TOP = 20;
const BOTTOM = 16;
const BOX_Y = 380;
const PIT_Y = 650;

const handle = (end: "up" | "down", y: number) => {
  const r = { x: 380, y: y - 15, w: 40, h: 30 };
  return { shaft: 9, end, art: r, hit: r, running: false };
};

function lift() {
  return inputEng({
    shaftHandles: true,
    handleHit: [handle("up", BOX_Y), handle("down", PIT_Y)],
    sim: {
      tower: {
        getTransport: (id: number) => (id === 9 ? { top: TOP, bottom: BOTTOM } : undefined),
        unitAt: () => undefined,
      },
    },
  });
}

describe("dragging an elevator's end", () => {
  it("lays the band the handle sits in out as the floors it reads", () => {
    const { e } = lift();
    expect([e.screenToFloor(BOX_Y), e.screenToFloor(PIT_Y)]).toEqual([TOP + 1, BOTTOM - 1]);
  });

  it("raises the top two floors on a drag of two floor heights up the box", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y - FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP + 1, 9);
    handlers.move(ptr({ sx: 400, sy: BOX_Y - 2 * FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP + 2, 9);
    handlers.up(ptr({ sx: 400, sy: BOX_Y - 2 * FLOOR }));
    expect(e.onExtendTo, "the release adds no floor of its own").toHaveBeenLastCalledWith("up", TOP + 2, 9);
    expect(e.onExtendEnd).toHaveBeenCalledOnce();
  });

  it("lowers the bottom two floors on a drag of two floor heights down the pit", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: PIT_Y }));
    handlers.move(ptr({ sx: 400, sy: PIT_Y + 2 * FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("down", BOTTOM - 2, 9);
    handlers.up(ptr({ sx: 400, sy: PIT_Y + 2 * FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("down", BOTTOM - 2, 9);
  });

  it("moves the end by the floors dragged, wherever on the handle the press took hold", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y + 14 }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y + 14 - 2 * FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP + 2, 9);
  });

  it("grows the shaft one floor on a still press", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y }));
    handlers.up(ptr({ sx: 400, sy: BOX_Y }));
    expect(e.onExtendTo.mock.calls).toEqual([["up", TOP + 1, 9]]);
    expect(e.onExtendEnd).toHaveBeenCalledOnce();
  });

  it("grows the shaft one floor on a press that wobbles but stays on the handle's floor", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y + 6 }));
    handlers.up(ptr({ sx: 400, sy: BOX_Y + 6 }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP + 1, 9);
  });

  it("leaves the shaft as it was after a drag out and back to the handle's floor", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y - 2 * FLOOR }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y }));
    handlers.up(ptr({ sx: 400, sy: BOX_Y }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP, 9);
  });

  it("shrinks the shaft on a drag of the box down into it", () => {
    const { e, handlers } = lift();
    handlers.down(ptr({ sx: 400, sy: BOX_Y }));
    handlers.move(ptr({ sx: 400, sy: BOX_Y + 2 * FLOOR }));
    expect(e.onExtendTo).toHaveBeenLastCalledWith("up", TOP - 2, 9);
  });
});

describe("a click on a handle the game resizes live", () => {
  /** A lift whose ends the game moves as each ask comes in, as a host that extends on every move does;
   *  each handle's hit box covers its whole floor band. */
  function liveLift() {
    const ends = { top: TOP, bottom: BOTTOM };
    const band = (end: "up" | "down", y: number) => {
      const r = { x: 380, y, w: 40, h: FLOOR };
      return { shaft: 9, end, art: r, hit: r, running: false };
    };
    const lift = inputEng({
      shaftHandles: true,
      handleHit: [band("up", 355), band("down", 625)],
      sim: { tower: { getTransport: (id: number) => (id === 9 ? { ...ends } : undefined), unitAt: () => undefined } },
    });
    lift.e.onExtendTo.mockImplementation((end: "up" | "down", floor: number) => {
      if (end === "up") ends.top = floor;
      else ends.bottom = floor;
    });
    return { ...lift, ends };
  }

  it("grows one floor when the press wobbles up across the box's top edge", () => {
    const { handlers, ends } = liveLift();
    handlers.down(ptr({ sx: 400, sy: 356 }));
    handlers.move(ptr({ sx: 400, sy: 353 }));
    handlers.up(ptr({ sx: 400, sy: 353 }));
    expect(ends.top).toBe(TOP + 1);
  });

  it("grows one floor when the press wobbles down across the box's bottom edge", () => {
    const { handlers, ends } = liveLift();
    handlers.down(ptr({ sx: 400, sy: 398 }));
    handlers.move(ptr({ sx: 400, sy: 401 }));
    handlers.up(ptr({ sx: 400, sy: 401 }));
    expect(ends.top).toBe(TOP + 1);
  });

  it("grows one floor when the press wobbles up across the pit's top edge", () => {
    const { handlers, ends } = liveLift();
    handlers.down(ptr({ sx: 400, sy: 627 }));
    handlers.move(ptr({ sx: 400, sy: 624 }));
    handlers.up(ptr({ sx: 400, sy: 624 }));
    expect(ends.bottom).toBe(BOTTOM - 1);
  });
});
