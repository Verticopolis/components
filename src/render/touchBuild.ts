import type { FacilityList } from "./catalogIndex";
import { findCatalogFacility } from "./catalogIndex";
import type { FacilityKind } from "./renderModel";
import { FLOOR } from "./scale";

/**
 * How a press on the tower turns into a build: which tools own a one-finger
 * touch drag and which pan, and where a touch room build lands once the
 * finger drags. Pure (no engine, no DOM, no Excalibur), so every game that
 * draws a tower routes and aims a touch the same way, and the whole matrix is
 * unit-testable. The renderer's input layer (`towerInputCamera`) still owns
 * the pointers themselves: tracking, tap slop, pinch, the long-press peek and
 * cancellation. A game asks these helpers from its `classifyDown` and its
 * action hooks.
 */

/** The catalog facts the routing reads on a facility. A game's own catalog
 *  passes as it is: `fixedSpan` marks a transport that places a fixed span
 *  (stairs, escalator) rather than sizing with a drag. */
export interface GestureFacility {
  readonly key: FacilityKind;
  readonly transport: boolean;
  readonly fixedSpan?: boolean;
}

/** The armed tool, as the routing sees it. */
export type GestureTool =
  | { readonly type: "inspect" }
  | { readonly type: "bulldoze" }
  | { readonly type: "skyBridge" }
  | { readonly type: "build"; readonly kind: FacilityKind };

/** What a one-finger touch drag does with a tool: `pan` moves the camera and
 *  a still release taps; the rest own the drag. `paint` lays a run, `shaft`
 *  sizes a drag-sized transport, `room` aims a lifted ghost. */
export type TouchRole = "pan" | "paint" | "shaft" | "room";

/**
 * Build tools that lay a contiguous run by dragging, as the original's floor
 * tool does. Floor and lobby paint a strip; parking chains its spaces the same
 * way (canon: "use parking spots like the floor tool, click and drag to make a
 * chain"). The parking ramp is a single fixture, so it aims like a room.
 */
export function isPaintKind(kind: FacilityKind): boolean {
  return kind === "floor" || kind === "lobby" || kind === "parking";
}

/** What a one-finger touch drag does with `tool` (see {@link TouchRole}).
 *  A kind the catalog does not list pans, so a stale tool never builds. */
export function touchRole<F extends GestureFacility>(catalog: FacilityList<F>, tool: GestureTool): TouchRole {
  if (tool.type !== "build") return "pan";
  if (isPaintKind(tool.kind)) return "paint";
  const facility = findCatalogFacility(catalog, tool.kind);
  if (!facility) return "pan";
  if (!facility.transport) return "room";
  return facility.fixedSpan === true ? "pan" : "shaft";
}

/**
 * Pan or act, for one pointer press.
 *
 * - `"pan"`: the drag moves the camera; a still release is a tap.
 * - `"action"`: the press, its drag and its release run the tool.
 *
 * A non-left button or a held pan key always pans: the pan key is the escape
 * hatch that lets a mouse (or a finger on a touchscreen laptop) pan with any
 * tool armed. Inspect always pans. On touch, one finger pans except for the
 * gestures that own the drag (paint runs, drag-sized shafts and room aiming,
 * {@link touchRole}); inspect, bulldoze, the sky bridge and the fixed-span
 * flights pan and act on a tap. On a mouse every other tool acts.
 *
 * `touch` is the pressing pointer's own type, never a guess from the screen,
 * the user agent or the primary pointer: a touchscreen PC with a mouse routes
 * each press by what pressed.
 */
export function classifyToolGesture<F extends GestureFacility>(
  catalog: FacilityList<F>,
  tool: GestureTool,
  button: number,
  touch: boolean,
  panKey: boolean,
): "pan" | "action" {
  if (button > 0 || panKey) return "pan";
  if (tool.type === "inspect") return "pan";
  if (touch && touchRole(catalog, tool) === "pan") return "pan";
  return "action";
}

/** How far above the finger a touch room build's ghost floats once dragged,
 *  in screen pixels: about a fingertip, so the thumb does not cover it. */
export const TOUCH_BUILD_LIFT_PX = 46;

/** The most floors the ghost lifts. The lift is a screen distance, and when
 *  zoomed out a fingertip spans many floors; the cap keeps the ghost near the
 *  finger in the world at any zoom. */
export const TOUCH_BUILD_LIFT_MAX_FLOORS = 2;

/** The touch room lift in floors at camera `zoom` (screen px per world px):
 *  a fingertip of screen distance, at least one floor and at most
 *  {@link TOUCH_BUILD_LIFT_MAX_FLOORS}. A bad zoom lifts the one floor. */
export function touchLiftFloors(zoom: number): number {
  const floors = Math.round(TOUCH_BUILD_LIFT_PX / (FLOOR * zoom));
  if (!Number.isFinite(floors)) return 1;
  return Math.max(1, Math.min(TOUCH_BUILD_LIFT_MAX_FLOORS, floors));
}

/**
 * A touch room build's aim: the cell it went down on (`oTile`, `oFloor`) and
 * the cell its ghost stands on now (`tile`, `floor`), which a release builds.
 * `lifting` latches once the drag is deliberate.
 */
export interface RoomAim {
  readonly tile: number;
  readonly floor: number;
  readonly oTile: number;
  readonly oFloor: number;
  readonly lifting: boolean;
}

/** The aim a touch room press starts with: exactly the pressed cell, so a
 *  still tap builds where the finger landed. */
export function startRoomAim(tile: number, floor: number): RoomAim {
  return { tile, floor, oTile: tile, oFloor: floor, lifting: false };
}

/**
 * The aim after the finger moves to cell (`tile`, `floor`) at camera `zoom`.
 * The lift latches once the drag leaves the press floor or moves two tiles
 * across (a tap's jitter stays put), and stays latched for the rest of the
 * press, even back over the press cell. Once latched the ghost stands
 * {@link touchLiftFloors} above the finger's floor, in the finger's column.
 * The host snaps the column to the kind's width and lets the engine judge the
 * floor; nothing here clamps or wraps it.
 */
export function moveRoomAim(aim: RoomAim, tile: number, floor: number, zoom: number): RoomAim {
  const lifting = aim.lifting || floor !== aim.oFloor || Math.abs(tile - aim.oTile) >= 2;
  return {
    tile,
    floor: lifting ? floor + touchLiftFloors(zoom) : floor,
    oTile: aim.oTile,
    oFloor: aim.oFloor,
    lifting,
  };
}

/** The sky bridge a first touch tap showed: its floor and the tiles `from`
 *  to `to` (exclusive) it lays. */
export interface ArmedBridge {
  readonly floor: number;
  readonly from: number;
  readonly to: number;
}

/** Whether a touch tap on a bridge gap lays it: a first tap shows the bridge
 *  and its price, and only a second tap on the same quoted bridge lays it. A
 *  touch has no hover, so the price would otherwise first show on the bill.
 *  `quote` is the engine's answer for the second tap's cell. */
export function secondTapLays(
  armed: ArmedBridge | null,
  floor: number,
  quote: { readonly from: number; readonly to: number },
): boolean {
  return (
    armed !== null &&
    armed.floor === floor &&
    armed.from === quote.from &&
    armed.to === quote.to &&
    quote.to > quote.from
  );
}
