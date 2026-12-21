import {
  classifyToolGesture,
  isPaintKind,
  moveRoomAim,
  secondTapLays,
  startRoomAim,
  touchLiftFloors,
  touchRole,
  type RoomAim,
} from "./touchBuild";
import { AIM_VECTORS, BRIDGE_TAP_VECTORS, LIFT_VECTORS, ROUTING_VECTORS, VECTOR_CATALOG } from "./touchBuildVectors";

/** Runs a vector's press and moves through an aim stepper. */
function aimsOf(
  step: (aim: RoomAim, tile: number, floor: number, zoom: number) => RoomAim,
  v: (typeof AIM_VECTORS)[number],
) {
  let aim = startRoomAim(v.down.tile, v.down.floor);
  return v.moves.map((m) => {
    aim = step(aim, m.tile, m.floor, v.zoom);
    return { tile: aim.tile, floor: aim.floor, lifting: aim.lifting };
  });
}

describe("touch routing", () => {
  it.each(ROUTING_VECTORS)("$id: a finger and a mouse each route as the vector says", (v) => {
    expect(classifyToolGesture(VECTOR_CATALOG, v.tool, 0, true, false)).toBe(v.touch);
    expect(classifyToolGesture(VECTOR_CATALOG, v.tool, 0, false, false)).toBe(v.mouse);
  });

  it.each(ROUTING_VECTORS)("$id: a non-left button or a held pan key pans on either pointer", (v) => {
    for (const touch of [true, false]) {
      expect(classifyToolGesture(VECTOR_CATALOG, v.tool, 1, touch, false)).toBe("pan");
      expect(classifyToolGesture(VECTOR_CATALOG, v.tool, 2, touch, false)).toBe("pan");
      expect(classifyToolGesture(VECTOR_CATALOG, v.tool, 0, touch, true)).toBe("pan");
    }
  });

  it("names each family's touch role", () => {
    const roles = Object.fromEntries(ROUTING_VECTORS.map((v) => [v.id, touchRole(VECTOR_CATALOG, v.tool)] as const));
    expect(roles).toMatchObject({
      inspect: "pan",
      bulldoze: "pan",
      "sky bridge": "pan",
      "room office": "room",
      "parking ramp aims like a room": "room",
      "paint parking": "paint",
      "fixed flight stairs": "pan",
      "shaft express": "shaft",
    });
  });

  it("paints floor, lobby and parking, and nothing else", () => {
    expect(["floor", "lobby", "parking"].every((k) => isPaintKind(k as "floor"))).toBe(true);
    expect(isPaintKind("parkingRamp")).toBe(false);
    expect(isPaintKind("office")).toBe(false);
  });
});

describe("touch room aim", () => {
  it.each(LIFT_VECTORS)("lifts $floors floor(s) at zoom $zoom", ({ zoom, floors }) => {
    expect(touchLiftFloors(zoom)).toBe(floors);
  });

  it.each(AIM_VECTORS)("$id", (v) => {
    expect(aimsOf(moveRoomAim, v)).toEqual(v.aims);
  });

  it("keeps the press cell whatever the finger does", () => {
    const aim = moveRoomAim(moveRoomAim(startRoomAim(4, 9), 8, 2, 1), 1, 1, 1);
    expect([aim.oTile, aim.oFloor]).toEqual([4, 9]);
  });

  it("starts a fresh press unlifted at its own cell, after any earlier lifted one", () => {
    moveRoomAim(startRoomAim(10, 5), 12, 8, 1);
    expect(startRoomAim(10, 5)).toEqual({ tile: 10, floor: 5, oTile: 10, oFloor: 5, lifting: false });
  });

  it("the vectors catch an aim that never lifts, and one that does not latch", () => {
    const noLift = (aim: RoomAim, tile: number, floor: number) => ({ ...aim, tile, floor });
    const noLatch = (aim: RoomAim, tile: number, floor: number, zoom: number) =>
      moveRoomAim({ ...aim, lifting: false }, tile, floor, zoom);
    const v = AIM_VECTORS[1];
    expect(aimsOf(noLift, v)).not.toEqual(v.aims);
    expect(aimsOf(noLatch, v)).not.toEqual(v.aims);
  });
});

describe("touch sky bridge taps", () => {
  it.each(BRIDGE_TAP_VECTORS)("$id", (v) => {
    expect(secondTapLays(v.armed, v.floor, v.quote)).toBe(v.lays);
  });
});
