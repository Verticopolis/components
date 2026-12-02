import type { MenuBarModel, MenuItemModel } from "../menuBarTemplate";
import type { ManualLook } from "./deskManualProtocol";

/**
 * The Player's Manual window's own menu bar on the desk: File, Edit, Options
 * and Help, drawn under the window's title bar, the menus a 1995 Help window
 * had. File > Exit closes the window, and Open in Browser shows the page in a
 * tab. Print Topic, Find and the looks act on the page inside the frame, so
 * the window sends the page a command for them (`deskManualProtocol`).
 *
 * This module builds the bar's model and says what each item reports (its
 * code, in `data-help-item`); the window (`deskManual`) does the work. A game
 * leaves out the Help menu's items it has no page for.
 *
 * The items show no shortcuts: Ctrl+P and Ctrl+K reach the manual only while
 * it has the focus, and the game's own keys otherwise.
 *
 * Cost: the bar is drawn when the window is built, and again when the look
 * changes.
 */

/** A link off the manual on the Help menu: its label and where it goes. */
export interface ManualMenuLink {
  readonly label: string;
  readonly href: string;
}

/** What the menu's items do, so tests can stand in. */
export interface ManualMenuDeps {
  readonly openInBrowser: () => void;
  readonly print: () => void;
  readonly exit: () => void;
  readonly find: () => void;
  readonly copyLink: () => void;
  readonly setLook: (look: ManualLook) => void;
  /** Help > What's New, or null where the game offers none. */
  readonly whatsNew: (() => void) | null;
  /** Help > Report a Problem…, or null where the game offers none. */
  readonly report: string | null;
  /** The Help menu's last link (a sponsor page, say), or null for none. */
  readonly sponsor: ManualMenuLink | null;
  /** Report a pick, with the item's code. */
  readonly track: (item: string) => void;
}

/** The Options items: each look's code and label. */
const LOOK_ITEMS: readonly (readonly [code: string, look: ManualLook, label: string])[] = [
  ["theme_light", "light", "Light"],
  ["theme_dark", "dark", "Dark"],
  ["theme_auto", "auto", "Match My Device"],
];

/** A new tab's link attributes, for the pages off the manual. */
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The window's bar while the page wears `look`: that Options item is
 *  checked. The Help menu is left out when it would hold nothing. */
export function manualMenuModel(deps: ManualMenuDeps, look: ManualLook): MenuBarModel {
  /** An item that reports `code` when picked, then runs `run`. */
  const item = (code: string, label: string, run?: () => void, rest: Partial<MenuItemModel> = {}): MenuItemModel => ({
    label,
    data: { "help-item": code },
    onPick: () => {
      deps.track(code);
      run?.();
    },
    ...rest,
  });
  const help: (MenuItemModel | { readonly kind: "separator" })[] = [];
  if (deps.whatsNew) help.push(item("whats_new", "What's New", deps.whatsNew));
  if (deps.report) help.push(item("report", "Report a Problem…", undefined, { href: deps.report, ...NEW_TAB }));
  if (deps.sponsor) {
    if (help.length) help.push({ kind: "separator" });
    help.push(item("sponsor", deps.sponsor.label, undefined, { href: deps.sponsor.href, ...NEW_TAB }));
  }
  return {
    id: "desk-help-menubar",
    label: "Player's Manual menu",
    menus: [
      {
        id: "dhm-file",
        label: "File",
        mnemonic: 0,
        items: [
          item("open_browser", "Open in Browser", deps.openInBrowser),
          item("print", "Print Topic…", deps.print),
          { kind: "separator" },
          item("exit", "Exit", deps.exit),
        ],
      },
      {
        id: "dhm-edit",
        label: "Edit",
        mnemonic: 0,
        items: [item("find", "Find…", deps.find), item("copy_link", "Copy Link to This Page", deps.copyLink)],
      },
      {
        id: "dhm-options",
        label: "Options",
        mnemonic: 0,
        items: LOOK_ITEMS.map(([code, to, label]) =>
          item(code, label, () => deps.setLook(to), { checked: to === look, radio: true }),
        ),
      },
      ...(help.length ? [{ id: "dhm-help", label: "Help", mnemonic: 0, items: help }] : []),
    ],
  };
}
