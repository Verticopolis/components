import type { SkylinePiece } from "./skylineCity";

/**
 * A game's own look for the scenery behind the tower: the sky's color, the
 * clouds' fill and the city's buildings. A game registers one
 * {@link SceneryLook}; each part it leaves out is drawn as before, and with
 * nothing registered nothing here runs.
 */

/** One building of the city, drawn by the game: its pictures sit on the
 *  building's base, as wide as the building and as tall as the game drew
 *  them (roof and all). */
export interface CityBuilding {
  /** The building by day. */
  readonly day: HTMLCanvasElement;
  /** Drawn over the day picture as the street lamps come on (lit windows),
   *  the same size; none for a building that stays dark. */
  readonly night?: HTMLCanvasElement;
}

export interface SceneryLook {
  /** The sky's fill for an in-game hour (fractional hours allowed), as a
   *  `#rrggbb` color. Called every frame, so keep it cheap. */
  sky?(hour: number): string;
  /** The clouds' fill for the weather (`"cloudy"` or `"rain"`), a CSS color. */
  cloud?(weather: string): string;
  /** The picture for a building of the city: called once per building body
   *  as the city is built, with its spot and size in tiles and floors. With
   *  this set the look draws whole buildings, so the city's own roofs,
   *  window grids and beacons are left out; a building it answers undefined
   *  for keeps the plain body. */
  building?(body: Readonly<SkylinePiece>): CityBuilding | undefined;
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
