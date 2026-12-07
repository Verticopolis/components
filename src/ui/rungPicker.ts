import { html, nothing, type TemplateResult } from "lit-html";
import { groupDigits } from "./format";

/**
 * The rung picker row: a color chip plus a native `<select>` of a price
 * ladder's four rungs and the No Rate off switch. One template for the room
 * editor card and a game's batch pricing dialog, so the two never drift on
 * option text or order. The rungs come from the game, which reads them from
 * its catalog.
 */

/** One rung of a price ladder, as the game's catalog lists it. */
export interface PriceRung {
  readonly level: 0 | 1 | 2 | 3;
  readonly label: "Very Low" | "Low" | "Average" | "High";
  readonly value: number;
}

/** What the picker can sit on: a ladder level, or the off-market state. */
export type RungChoice = 0 | 1 | 2 | 3 | "noRate";

/** One rung's option text: `Very Low  $2,000`. The billing period is not
 *  repeated here; the card's label already says it. */
export function rungOptionLabel(r: PriceRung): string {
  return `${r.label}  $${groupDigits(r.value)}`;
}

/** The disabled divider between the ladder and the off switch, so No Rate
 *  reads as a switch and not a fifth price. */
const DIVIDER = "──────";

/** What the picker takes. */
export interface RungPickerOptions {
  /** The select's element id. */
  readonly id: string;
  readonly rungs: readonly PriceRung[];
  readonly current: RungChoice;
  readonly ariaLabel: string;
  readonly disabled?: boolean;
  /** Runs when the player picks a rung. */
  readonly onChange?: (e: Event) => void;
}

/** The picker. The chip is decoration (the rung's name is in the select), and
 *  No Rate draws it hollow. The selection rides `data-current`, written after
 *  render by {@link syncRungSelects}: an option's own selected binding lands
 *  before it is attached, where some DOMs drop it. */
export function rungPickerTemplate(opts: RungPickerOptions): TemplateResult {
  const { rungs, current } = opts;
  return html`<span class="rung-chip" data-rung=${current === "noRate" ? "none" : current} aria-hidden="true"></span><select
      id=${opts.id}
      class="field"
      aria-label=${opts.ariaLabel}
      data-current=${String(current)}
      ?disabled=${opts.disabled ?? false}
      @change=${opts.onChange ?? nothing}
    >
      ${rungs.map((r) => html`<option value=${r.level}>${rungOptionLabel(r)}</option>`)}
      <option disabled>${DIVIDER}</option>
      <option value="noRate">No Rate</option>
    </select>`;
}

/**
 * Point every rung picker under `root` at its `data-current`, after render so
 * the options are attached. A select that already agrees is left alone, and
 * so is a focused one, since some platforms move `value` while the player
 * arrows through the open list; the change handler's own refresh and the
 * first render after blur reconcile it. Call after every render that may
 * hold a picker.
 */
export function syncRungSelects(root: ParentNode): void {
  for (const s of root.querySelectorAll<HTMLSelectElement>("select[data-current]")) {
    if (s.ownerDocument.activeElement === s) continue;
    const v = s.dataset.current!;
    if (s.value !== v) s.value = v;
  }
}
