import type { SkylinePiece } from "./skylineCity";

/**
 * A game's own look for the scenery behind the tower: the sky's color, the
 * clouds' fill and the city's buildings. A game registers one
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
}

let active: SceneryLook | null = null;

/** Register the look, or null for none. Set it before the tower scene is
 *  built: the city is built once per scene, and the sky and clouds read the
 *  look every frame. */
export function setSceneryLook(look: SceneryLook | null): void {
  active = look;
}

/** The registered look, or null. */
export function sceneryLook(): SceneryLook | null {
  return active;
}
