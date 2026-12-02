/**
 * What a game and the Player's Manual pages inside its Help window say to
 * each other, as messages between the window and its frame. The manual's
 * page tells the game each page it shows ({@link ManualPageMessage}), and the
 * game keeps the window's title, Back and Forward from those. The window's
 * menus act on the page through {@link ManualCommand}s: Print Topic, Find,
 * and a look from Options. The page names its look in every page message so
 * Options can check it.
 *
 * Each side checks who sent a message before reading it: the game hears only
 * its own frame from the manual's origin, and the page hears only the game's.
 */

/** The `type` of the message a manual page sends the game. */
export const MANUAL_PAGE_TYPE = "vc-manual-page";

/** The `type` of a message the game sends a manual page. */
export const MANUAL_COMMAND_TYPE = "vc-manual-command";

/** The manual's looks, as its Options menu names them. */
export type ManualLook = "light" | "dark" | "auto";
export const MANUAL_LOOKS: readonly ManualLook[] = ["light", "dark", "auto"];

/** What a manual page tells the game it shows. */
export interface ManualPageMessage {
  readonly type: typeof MANUAL_PAGE_TYPE;
  /** The page's address under the manual's base, with its query and hash,
   *  starting with "/" ("/rooms/hotels/"). */
  readonly path: string;
  /** The page's title, for the window's title bar. */
  readonly title: string;
  /** The page's look, for the window's Options menu. */
  readonly look: ManualLook;
}

/** What the game asks a manual page to do: print itself, open its search,
 *  or wear a look. */
export type ManualCommand =
  | { readonly type: typeof MANUAL_COMMAND_TYPE; readonly command: "print" | "find" }
  | { readonly type: typeof MANUAL_COMMAND_TYPE; readonly command: "look"; readonly look: ManualLook };

/** A `.` or `..` segment of a path, spelled out or escaped (`%2e`). */
const DOT_SEGMENT = /\/(?:\.|%2e){1,2}(?=\/|$)/i;

/** Whether `path`'s own part (before any query or hash) stays under the
 *  manual's base however the game joins it to its own: a browser reads a
 *  backslash as a slash and drops tabs and line breaks before it reads the
 *  rest, and a dot segment climbs out. */
const underBase = (path: string): boolean => {
  const own = path.split(/[?#]/, 1)[0];
  return !/[\\\t\n\r]/.test(own) && !DOT_SEGMENT.test(own);
};

const isLook = (look: unknown): look is ManualLook => MANUAL_LOOKS.includes(look as ManualLook);

/** The command in a message from the game, else null. The caller has already
 *  checked who sent it. */
export function readManualCommand(data: unknown): ManualCommand | null {
  if (!data || typeof data !== "object") return null;
  const { type, command, look } = data as Record<string, unknown>;
  if (type !== MANUAL_COMMAND_TYPE) return null;
  if (command === "print" || command === "find") return { type, command };
  if (command === "look" && isLook(look)) return { type, command, look };
  return null;
}

/** The data of a message from the manual when it is a page message, else
 *  null. The caller has already checked who sent it. A path must stay on the
 *  manual's own host and under its base (no backslash, tab or line break,
 *  and no `.` or `..` segment, spelled out or escaped), a title is cut to 200 characters, and a
 *  look the window does not know reads as "auto". */
export function readPageMessage(data: unknown): ManualPageMessage | null {
  if (!data || typeof data !== "object") return null;
  const { type, path, title, look } = data as Record<string, unknown>;
  if (type !== MANUAL_PAGE_TYPE || typeof path !== "string" || typeof title !== "string") return null;
  if (!path.startsWith("/") || path.startsWith("//") || !underBase(path)) return null;
  return { type, path, title: title.slice(0, 200), look: isLook(look) ? look : "auto" };
}
