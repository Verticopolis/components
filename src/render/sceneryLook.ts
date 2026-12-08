import type { SkylinePiece } from "./skylineCity";

/**
 * A game's own look for the scenery around the tower: the sky's color, the
 * clouds' fill, the city's buildings and the rooftop crane. A game registers one
 * {@link SceneryLook}; each part it leaves out is drawn as before, and with
 * nothing registered nothing here runs.
 */

/** A rect of a picture, in its pixels. */
export interface CityRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** One piece of a city building, cut from a picture the game drew. Pieces
 *  share their pictures: each distinct picture is one texture however many
 *  pieces use it, so a city stays a handful of textures. */
export interface CityPart {
  /** The picture the piece is cut from. */
  readonly image: HTMLCanvasElement;
  /** The rect of `image` to draw (all of it when left out). A rect that
   *  reaches past the picture's edge repeats it across the piece, the way the
   *  city's own window grids repeat; on a renderer without a graphics card
   *  such a piece is left out, as the window grids are. */
  readonly source?: CityRect;
  /** Where the piece goes, in pixels from the body's bottom-left corner on
   *  the ground: y grows downward, so a piece above the base has a negative
   *  y. */
  readonly x: number;
  readonly y: number;
  /** The piece's drawn size; the source rect is stretched to it. */
  readonly w: number;
  readonly h: number;
  /** Shown only while the street lamps are on, fading with them (lit
   *  windows, a night wash over the walls). */
  readonly night?: boolean;
}

export interface SceneryLook {
  /** The sky's fill for an in-game hour (fractional hours allowed), as a
   *  `#rrggbb` color. Called every frame, so keep it cheap. */
  sky?(hour: number): string;
  /** The clouds' fill for the weather (`"cloudy"` or `"rain"`), a CSS color. */
  cloud?(weather: string): string;
  /** The pieces of a building of the city, drawn in order (later pieces over
   *  earlier ones): called once per building body as the city is built, with
   *  its spot and size in tiles and floors. With this set the look draws whole
   *  buildings, so the city's own roofs, window grids and beacons are left
   *  out; a building it answers undefined for keeps the plain body. */
  building?(body: Readonly<SkylinePiece>): readonly CityPart[] | undefined;
  /** Draws the rooftop crane in place of the tower crane, on the
   *  {@link CRANE_GRID_W} by {@link CRANE_GRID_H} grid (the context is
   *  already scaled to it, and the picture is cleared before each call).
   *  `t` is the decorative clock in seconds, which stops while the game is
   *  paused or motion is reduced, and `lit` says the evening lights are on.
   *  Called on each frame the clock moves, so keep it cheap. */
  crane?(ctx: CanvasRenderingContext2D, t: number, lit: boolean): void;
}

/** The grid a crane look draws on, in base pixels: the crane's picture is
 *  this grid blown up by the crane's own scale. The roof line is the grid's
 *  bottom edge, and the mast stands at {@link CRANE_GRID_MAST_X}, over the
 *  roof the crane is perched on. */
export const CRANE_GRID_W = 128;
export const CRANE_GRID_H = 76;
export const CRANE_GRID_MAST_X = 56;

let active: SceneryLook | null = null;

/** Register the look, or null for none. Set it before the tower scene is
 *  built: the city is built once per scene, and the sky, the clouds and the
 *  crane read the look every frame. */
export function setSceneryLook(look: SceneryLook | null): void {
  active = look;
}

/** The registered look, or null. */
export function sceneryLook(): SceneryLook | null {
  return active;
}
