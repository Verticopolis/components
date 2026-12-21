import type { FacilityKind } from "./renderModel";
import type { GestureFacility, GestureTool, RoomAim } from "./touchBuild";

/**
 * The shared touch-building cases, as data: each game that wires
 * `touchBuild` runs these through its own input adapter, so the web game and
 * every other consumer route and aim a touch the same way. The expected
 * answers are written out by hand from the rules in `touchBuild.ts`'s docs,
 * never computed by the helpers under test. Data only; no behavior.
 */

/** A small catalog naming one kind of each routing family. */
export const VECTOR_CATALOG: { readonly mode: "modern"; readonly facilities: readonly GestureFacility[] } = {
  mode: "modern",
  facilities: [
    { key: "office", transport: false },
    { key: "hotelSuite", transport: false },
    { key: "parkingRamp", transport: false },
    { key: "floor", transport: false },
    { key: "lobby", transport: false },
    { key: "parking", transport: false },
    { key: "stairs", transport: true, fixedSpan: true },
    { key: "escalator", transport: true, fixedSpan: true },
    { key: "elevatorStandard", transport: true, fixedSpan: false },
    { key: "elevatorService", transport: true, fixedSpan: false },
    { key: "elevatorExpress", transport: true, fixedSpan: false },
  ],
};

const build = (kind: FacilityKind): GestureTool => ({ type: "build", kind });

/** One press: the tool, the pressing pointer and what it must do. `touch`
 *  routes a finger; `mouse` a left mouse button with no pan key. A non-left
 *  button and a held pan key pan for every tool on both pointers. */
export interface RoutingVector {
  readonly id: string;
  readonly tool: GestureTool;
  readonly touch: "pan" | "action";
  readonly mouse: "pan" | "action";
}

export const ROUTING_VECTORS: readonly RoutingVector[] = [
  { id: "inspect", tool: { type: "inspect" }, touch: "pan", mouse: "pan" },
  { id: "bulldoze", tool: { type: "bulldoze" }, touch: "pan", mouse: "action" },
  { id: "sky bridge", tool: { type: "skyBridge" }, touch: "pan", mouse: "action" },
  { id: "room office", tool: build("office"), touch: "action", mouse: "action" },
  { id: "room two-story suite", tool: build("hotelSuite"), touch: "action", mouse: "action" },
  { id: "parking ramp aims like a room", tool: build("parkingRamp"), touch: "action", mouse: "action" },
  { id: "paint floor", tool: build("floor"), touch: "action", mouse: "action" },
  { id: "paint lobby", tool: build("lobby"), touch: "action", mouse: "action" },
  { id: "paint parking", tool: build("parking"), touch: "action", mouse: "action" },
  { id: "fixed flight stairs", tool: build("stairs"), touch: "pan", mouse: "action" },
  { id: "fixed flight escalator", tool: build("escalator"), touch: "pan", mouse: "action" },
  { id: "shaft standard", tool: build("elevatorStandard"), touch: "action", mouse: "action" },
  { id: "shaft service", tool: build("elevatorService"), touch: "action", mouse: "action" },
  { id: "shaft express", tool: build("elevatorExpress"), touch: "action", mouse: "action" },
  { id: "a kind the catalog lacks never builds on touch", tool: build("metro"), touch: "pan", mouse: "action" },
];

/** The lift in floors at a camera zoom, with FLOOR = 45 world px and a
 *  46 px fingertip: round(46 / (45 * zoom)), kept in 1..2. The one-to-two
 *  floor threshold is zoom 46 / 67.5 (about 0.6815). */
export const LIFT_VECTORS: readonly { readonly zoom: number; readonly floors: number }[] = [
  { zoom: 0.1, floors: 2 },
  { zoom: 0.25, floors: 2 },
  { zoom: 0.5, floors: 2 },
  { zoom: 0.68, floors: 2 },
  // The threshold itself: 46 / (45 * z) is exactly 1.5, which rounds up.
  { zoom: 46 / 67.5, floors: 2 },
  { zoom: 0.69, floors: 1 },
  { zoom: 1, floors: 1 },
  { zoom: 2, floors: 1 },
  { zoom: 3, floors: 1 },
  { zoom: 0, floors: 1 },
  { zoom: Number.NaN, floors: 1 },
];

/** A touch room press at a cell, the cells its drag reaches, in order, at one
 *  zoom, and the aim after each move. The last aim is what a release builds. */
export interface AimVector {
  readonly id: string;
  readonly zoom: number;
  readonly down: { readonly tile: number; readonly floor: number };
  readonly moves: readonly { readonly tile: number; readonly floor: number }[];
  readonly aims: readonly Pick<RoomAim, "tile" | "floor" | "lifting">[];
}

export const AIM_VECTORS: readonly AimVector[] = [
  { id: "a still tap builds the pressed cell", zoom: 1, down: { tile: 10, floor: 5 }, moves: [], aims: [] },
  {
    id: "jitter of one tile does not lift; two tiles latch, and a return keeps it",
    zoom: 1,
    down: { tile: 10, floor: 5 },
    moves: [
      { tile: 11, floor: 5 },
      { tile: 12, floor: 5 },
      { tile: 10, floor: 5 },
      { tile: 10, floor: 4 },
    ],
    aims: [
      { tile: 11, floor: 5, lifting: false },
      { tile: 12, floor: 6, lifting: true },
      { tile: 10, floor: 6, lifting: true },
      { tile: 10, floor: 5, lifting: true },
    ],
  },
  {
    id: "a one-floor drag latches at once",
    zoom: 1,
    down: { tile: 10, floor: 5 },
    moves: [{ tile: 10, floor: 6 }],
    aims: [{ tile: 10, floor: 7, lifting: true }],
  },
  {
    id: "zoomed out, the lift is two floors",
    zoom: 0.5,
    down: { tile: 10, floor: 5 },
    moves: [
      { tile: 12, floor: 5 },
      { tile: 30, floor: 8 },
    ],
    aims: [
      { tile: 12, floor: 7, lifting: true },
      { tile: 30, floor: 10, lifting: true },
    ],
  },
  {
    id: "a basement press lifts toward the ground, never wraps",
    zoom: 1,
    down: { tile: 3, floor: -4 },
    moves: [{ tile: 3, floor: -5 }],
    aims: [{ tile: 3, floor: -4, lifting: true }],
  },
];

/** Sky bridge taps: what the first tap armed (null for none), the second
 *  tap's floor and quote, and whether it lays the bridge. */
export const BRIDGE_TAP_VECTORS: readonly {
  readonly id: string;
  readonly armed: { readonly floor: number; readonly from: number; readonly to: number } | null;
  readonly floor: number;
  readonly quote: { readonly from: number; readonly to: number };
  readonly lays: boolean;
}[] = [
  { id: "a first tap only shows", armed: null, floor: 20, quote: { from: 40, to: 52 }, lays: false },
  {
    id: "a second tap on the same bridge lays",
    armed: { floor: 20, from: 40, to: 52 },
    floor: 20,
    quote: { from: 40, to: 52 },
    lays: true,
  },
  {
    id: "another floor shows anew",
    armed: { floor: 20, from: 40, to: 52 },
    floor: 21,
    quote: { from: 40, to: 52 },
    lays: false,
  },
  {
    id: "another gap shows anew",
    armed: { floor: 20, from: 40, to: 52 },
    floor: 20,
    quote: { from: 60, to: 70 },
    lays: false,
  },
  {
    id: "no gap lays nothing",
    armed: { floor: 20, from: 40, to: 40 },
    floor: 20,
    quote: { from: 40, to: 40 },
    lays: false,
  },
];
