/**
 * The Elevator Stops dialog: which floors a shaft's cars stop at, one check
 * box per floor, top floor first, with All and Every Other to set many at
 * once, and OK and Cancel. It is a view for the shared modal (`ModalShell`
 * from `windows/uiModal`), which draws the window around it.
 *
 * The rules stay the game's: it says which floors the player may change
 * (`toggles`), words the line above the list and each floor's label, and
 * turns the changes OK hands it into its own commands. A floor the player may
 * not change is drawn checked or not as the game gave it, and grayed.
 *
 * Cost: nothing runs per frame. The dialog draws on open and again on each
 * press inside it (a check box, All, Every Other), each time over the
 * shaft's floors, at most a few hundred.
 */
import { html, type TemplateResult } from "lit-html";
import "../styles/game/stops-dialog.css"; // the floor list
import { messageActionsTemplate, type MessageParagraph } from "./messageBox";
import type { ModalView } from "./uiModal";

/** One floor of the shaft, as the game gives it. */
export interface StopChoice {
  /** The game's floor number, handed back in the changes. */
  readonly floor: number;
  /** What the list says for it ("Floor 12", "Floor 1 (Lobby)", "Floor B1"). */
  readonly label: string;
  /** Whether cars stop there now. */
  readonly served: boolean;
  /** Whether the player may turn this stop on or off. */
  readonly toggles: boolean;
}

/** One floor whose stop OK changes. */
export interface StopChange {
  readonly floor: number;
  readonly stop: boolean;
}

/** What the dialog shows and whom it tells. */
export interface StopsDialogOptions {
  /** The title bar's words; "Elevator Stops" unless given. */
  readonly title?: string;
  /** The line above the list, worded by the game. */
  readonly intro: MessageParagraph;
  /** The shaft's floors, in any order: the list draws the top floor first. */
  readonly stops: readonly StopChoice[];
  /** Draw the dialog again with `view` (`ModalShell.render`), after a press
   *  inside it. */
  redraw(view: ModalView): void;
  /** OK: the floors whose stop the player changed, bottom first (none when
   *  nothing changed). The caller closes the dialog. */
  ok(changes: readonly StopChange[]): void;
  /** Cancel: nothing changes. The caller closes the dialog. Esc, the ✕ and
   *  a click outside close it through the modal's own cancel path, as for
   *  every modal view, and do not call this. */
  cancel(): void;
}

/** The ids the CSS and the tests name. */
export const STOPS_DIALOG_DOM = { list: "stops-list" } as const;

/**
 * The dialog as a view for `ModalShell.open`. Every Other keeps every second
 * floor the player may change, counted up from the lowest one, which stays;
 * All checks every floor the player may change.
 */
export function stopsDialogView(opts: StopsDialogOptions): ModalView {
  const floors = [...opts.stops].sort((a, b) => b.floor - a.floor);
  const checked = new Map(floors.map((s) => [s.floor, s.served]));
  const changeable = floors.filter((s) => s.toggles);
  const title = opts.title ?? "Elevator Stops";
  const view = (): ModalView => ({ title, body: body() });
  const redraw = (): void => opts.redraw(view());
  const set = (floor: number, on: boolean): void => {
    checked.set(floor, on);
    redraw();
  };
  const all = (): void => {
    for (const s of changeable) checked.set(s.floor, true);
    redraw();
  };
  const everyOther = (): void => {
    changeable
      .slice()
      .reverse()
      .forEach((s, i) => checked.set(s.floor, i % 2 === 0));
    redraw();
  };
  const ok = (): void => {
    const changes: StopChange[] = [];
    for (const s of [...changeable].reverse()) {
      const now = checked.get(s.floor) === true;
      if (now !== s.served) changes.push({ floor: s.floor, stop: now });
    }
    opts.ok(changes);
  };
  const row = (s: StopChoice): TemplateResult =>
    html`<li>
      <label class="stops-floor"
        ><input
          type="checkbox"
          data-floor=${s.floor}
          ?disabled=${!s.toggles}
          .checked=${checked.get(s.floor) === true}
          @change=${(e: Event) => set(s.floor, (e.target as HTMLInputElement).checked)}
        />${s.label}</label
      >
    </li>`;
  const body = (): TemplateResult => html`
    <p>${opts.intro}</p>
    <ul id=${STOPS_DIALOG_DOM.list} class="stops-list" aria-label="Floors">
      ${floors.map(row)}
    </ul>
    <div class="stops-quick">
      <button type="button" class="btn" data-act="all" ?disabled=${changeable.length === 0} @click=${all}>All</button>
      <button type="button" class="btn" data-act="every-other" ?disabled=${changeable.length < 2} @click=${everyOther}>
        Every Other
      </button>
    </div>
    ${messageActionsTemplate([
      { label: "OK", primary: true, act: "ok", autofocus: true, onPress: ok },
      { label: "Cancel", act: "cancel", onPress: opts.cancel },
    ])}
  `;
  return view();
}
