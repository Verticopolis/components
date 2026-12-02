import { buildHelpWindow, type HelpWindow } from "./deskHelp";
import { manualMenuModel, type ManualMenuDeps, type ManualMenuLink } from "./deskManualMenu";
import { MANUAL_COMMAND_TYPE, readPageMessage, type ManualCommand, type ManualLook } from "./deskManualProtocol";

/**
 * The Player's Manual in its own window on the desk: the Help window
 * (`buildHelpWindow`) showing the manual's pages in a frame. The manual's
 * pages say which page they show (`deskManualProtocol`); the window keeps its
 * own Back and Forward from those, and moves the frame with
 * `location.replace`, so the game's own browser history never fills with
 * manual pages. Its menu bar (`deskManualMenu`) acts on the page through
 * commands it posts to the frame.
 *
 * The game says where the manual's pages are and what the Help menu offers;
 * this keeps the window's pages, title, buttons and menus.
 *
 * Cost: nothing runs per frame; one message per manual page shown, and the
 * menu bar redraws when the page's look changes.
 */

/** The window's title, and the page title it falls back to. */
export const MANUAL_TITLE = "Player's Manual";

/** What the game does when the window opens and closes. */
export interface ManualWindowHooks {
  /** Heard when the window's ✕ or File > Exit closes it. */
  readonly closed: () => void;
  /** Heard when the game shows a page in it, so the desk brings it up. */
  readonly shown: () => void;
  /** Heard on a pick from the window's menu bar, with the item's code. */
  readonly menuPicked: (item: string) => void;
}

/** Where the manual is and what its Help menu offers. */
export interface ManualWindowOptions {
  /** The manual's own address for `path`, a page under the manual's base
   *  ("/rooms/hotels/"). Contents is "/". */
  readonly manualHref: (path: string) => string;
  /** The address Open in Browser and Copy Link give for `path`, where it
   *  differs from the frame's (a copy of the manual inside an app, say, whose
   *  pages a browser cannot open). The frame's own address when left out. */
  readonly browserHref?: (path: string) => string;
  readonly hooks: ManualWindowHooks;
  /** Help > What's New's page under the manual's base, or null for none. */
  readonly whatsNew: string | null;
  /** Help > Report a Problem…'s address, or null for none. */
  readonly report: string | null;
  /** The Help menu's last link, or null for none. */
  readonly sponsor: ManualMenuLink | null;
}

export class ManualWindow {
  readonly frame: HelpWindow;
  /** The pages shown, oldest first, and which one shows now. */
  private pages: string[] = [];
  private at = -1;
  /** The page Back or Forward is loading, until it says it shows; null when
   *  neither is under way. */
  private going: number | null = null;
  private readonly manualOrigin: string;
  /** Run once when the window next closes, by the player or the desk. */
  private closing: (() => void)[] = [];
  /** The look the page shown last said it wears, which Options checks. */
  private look: ManualLook = "auto";
  private readonly menuDeps: ManualMenuDeps;

  constructor(
    private readonly doc: Document,
    private readonly options: ManualWindowOptions,
  ) {
    const view = doc.defaultView;
    this.manualOrigin = new URL(options.manualHref("/"), (view ?? globalThis).location.href).origin;
    const whatsNew = options.whatsNew;
    this.menuDeps = {
      openInBrowser: () => this.openInBrowser(),
      print: () => this.send({ type: MANUAL_COMMAND_TYPE, command: "print" }),
      exit: () => this.close(),
      find: () => {
        // The page's search box can take the focus only once its frame has it.
        this.frame.page.focus();
        this.send({ type: MANUAL_COMMAND_TYPE, command: "find" });
      },
      copyLink: () => {
        if (!view) return;
        const href = new URL(this.browserHref(), view.location.href).href;
        void view.navigator.clipboard?.writeText(href).catch(() => {});
      },
      setLook: (look) => {
        this.setLook(look);
        this.send({ type: MANUAL_COMMAND_TYPE, command: "look", look });
      },
      whatsNew: whatsNew === null ? null : () => this.go(whatsNew),
      report: options.report,
      sponsor: options.sponsor,
      track: options.hooks.menuPicked,
    };
    this.frame = buildHelpWindow(
      doc,
      MANUAL_TITLE,
      {
        contents: () => this.go("/"),
        back: () => this.step(-1),
        forward: () => this.step(1),
        openInBrowser: () => this.openInBrowser(),
        close: { label: "Close the Player's Manual", onClick: () => this.close() },
      },
      { model: manualMenuModel(this.menuDeps, this.look) },
    );
    this.frame.root.hidden = true;
    view?.addEventListener("message", this.onMessage);
  }

  /** Whether the window is open on the desk. */
  isOpen(): boolean {
    return !this.frame.root.hidden;
  }

  /** Show the manual page at `href` (the game's address for it, with any
   *  query the game marks it with) and open the window. */
  show(href: string): void {
    const frameWin = this.frame.page.contentWindow;
    // Only the frame's first page may come from `src`: once it has shown one,
    // a new `src` would add an entry to the game's history.
    if (frameWin && this.frame.page.getAttribute("src")) frameWin.location.replace(href);
    else this.frame.page.src = href;
    this.frame.root.hidden = false;
    this.options.hooks.shown();
  }

  /** Run `fn` once when the window next closes (a game's Help pause ends there). */
  whenClosed(fn: () => void): void {
    this.closing.push(fn);
  }

  /** Close the window (the player's ✕, File > Exit or the window menu) and
   *  empty its frame, so a page's scripts stop; the next open starts a fresh
   *  history. The frame is emptied with `replace`: removing its `src` would
   *  navigate it to a blank page with a new entry in the game's history. */
  close(): void {
    if (!this.isOpen()) return;
    this.shut();
    this.options.hooks.closed();
  }

  /** Stop hearing the manual's pages and take the menu bar's listeners off
   *  the page; the desk is coming down, and the next desk builds its own
   *  window. An open window closes without counting as the player's close. */
  dispose(): void {
    if (this.isOpen()) this.shut();
    this.doc.defaultView?.removeEventListener("message", this.onMessage);
    this.frame.dispose();
  }

  /** The address of the page showing now, under the manual's base. */
  current(): string | null {
    return this.pages[this.at] ?? null;
  }

  private shut(): void {
    // An open menu would otherwise keep catching the game's next press.
    this.frame.menus.close(false, "outside");
    this.frame.root.hidden = true;
    this.frame.page.contentWindow?.location.replace("about:blank");
    this.pages = [];
    this.at = -1;
    this.going = null;
    this.frame.setNav({ back: false, forward: false });
    this.frame.setTitle(MANUAL_TITLE);
    const run = this.closing;
    this.closing = [];
    for (const fn of run) fn();
  }

  private readonly onMessage = (e: MessageEvent): void => {
    // A closed window ignores the last words of the page it just emptied.
    if (!this.isOpen() || e.origin !== this.manualOrigin || e.source !== this.frame.page.contentWindow) return;
    const page = readPageMessage(e.data);
    if (!page) return;
    this.setLook(page.look);
    this.frame.setTitle(page.title === MANUAL_TITLE ? MANUAL_TITLE : `${page.title} - ${MANUAL_TITLE}`);
    this.record(page.path);
    this.syncNav();
  };

  private go(path: string): void {
    this.frame.page.contentWindow?.location.replace(this.options.manualHref(path));
  }

  /** Note that the frame shows `path`. While Back or Forward is under way,
   *  the page it heads for ends the trip, and the page being left (or one
   *  passed on the way) saying it again changes nothing; any other page is a
   *  new visit from the page shown last. */
  private record(path: string): void {
    const going = this.going;
    if (going !== null) {
      if (this.pages[going] === path) {
        this.at = going;
        this.going = null;
        return;
      }
      const from = Math.min(this.at, going);
      const to = Math.max(this.at, going);
      if (this.pages.slice(from, to + 1).includes(path)) return;
      this.going = null;
    }
    if (this.pages[this.at] === path) return;
    this.pages = [...this.pages.slice(0, this.at + 1), path];
    this.at = this.pages.length - 1;
  }

  private step(by: -1 | 1): void {
    const to = (this.going ?? this.at) + by;
    if (to < 0 || to >= this.pages.length) return;
    this.going = to;
    this.syncNav();
    this.go(this.pages[to]);
  }

  /** The address a browser opens for the page showing now. */
  private browserHref(): string {
    return (this.options.browserHref ?? this.options.manualHref)(this.current() ?? "/");
  }

  private openInBrowser(): void {
    this.doc.defaultView?.open(this.browserHref(), "_blank", "noopener,noreferrer");
  }

  /** Ask the page in the frame to do `command`; only the manual's origin
   *  hears it. */
  private send(command: ManualCommand): void {
    this.frame.page.contentWindow?.postMessage(command, this.manualOrigin);
  }

  /** Check `look` in Options, redrawing the bar only when it changes. */
  private setLook(look: ManualLook): void {
    if (look === this.look) return;
    this.look = look;
    this.frame.menus.render(manualMenuModel(this.menuDeps, look));
  }

  private syncNav(): void {
    const at = this.going ?? this.at;
    this.frame.setNav({ back: at > 0, forward: at < this.pages.length - 1 });
  }
}
