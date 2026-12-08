import { html, nothing } from "lit-html";
import { live } from "lit-html/directives/live.js";
import type { ModalView } from "./uiModal";
import { rungPickerTemplate, type PriceRung, type RungChoice } from "./rungPicker";
import { groupDigits } from "./format";

/**
 * The Set all dialog's bodies: every room of one kind priced at once. A pure
 * function of the dialog's state, drawn again by the controller
 * (`batchPricingDialog.ts`) on every input. A band (a range of prices) gets
 * the two rule-set radios, the ± price adjuster, the only-default filter, a
 * live preview and Apply / Cancel; a ladder gets the rung picker in their
 * place. The price field binds its value through `live()`, so a redraw on a
 * keystroke leaves the caret where it is.
 */

/** What the game asks of a whole kind: a price, its default, or (on a
 *  ladder) off the market. */
export type BatchTarget = number | "default" | "noRate";

/** The filter the dialog sets. */
export interface BatchRentOptions {
  /** Only touch rooms still on the default price. */
  onlyDefaultPriced?: boolean;
}

/** What the game's simulation says a batch does (or did): the rooms of the
 *  kind, those it changes, and those it leaves or clamps. */
export interface BatchRentResult {
  readonly matched: number;
  readonly eligible: number;
  readonly changed: number;
  readonly skippedSold: number;
  readonly skippedCustom: number;
  readonly customOverwritten: number;
  readonly clampedLow: number;
  readonly clampedHigh: number;
}

/** What a kind's price can be, from the game's catalog: a ladder of rungs or
 *  a band. */
export type PriceOptions =
  | { readonly shape: "ladder"; readonly rungs: readonly PriceRung[]; readonly noRate: true }
  | {
      readonly shape: "band";
      readonly band: { readonly default: number; readonly min: number; readonly max: number; readonly step: number };
    };

export interface BatchPricingCtx {
  noun: string;
  priceWord: string;
  band: { default: number; min: number; max: number; step: number };
}

export interface BatchPricingState {
  mode: "set" | "default";
  /** The raw text in the price field (snapped only on commit), so re-rendering
   *  never reformats mid-type. */
  priceRaw: string;
  only: boolean;
  /** The bulk reset needs a confirming second click; armed by the first. */
  resetArmed: boolean;
  /** The preview sentence, or "" before the first preview. */
  previewMsg: string;
  applyDisabled: boolean;
}

export interface BatchPricingHandlers {
  onDec: () => void;
  onInc: () => void;
  onPriceInput: (e: Event) => void;
  onPriceChange: () => void;
  onModeChange: (e: Event) => void;
  onOnlyChange: (e: Event) => void;
  onApply: () => void;
  onCancel: () => void;
}

const money = (n: number): string => `$${groupDigits(n)}`;

/** How a batch target reads in a sentence: the labelled default, or the amount. */
export function batchPriceText(ctx: BatchPricingCtx, target: BatchTarget): string {
  return target === "default" ? `the default (${money(ctx.band.default)})` : money(target as number);
}

/** The preview sentence for a band batch. */
export function batchPreviewMessage(ctx: BatchPricingCtx, target: BatchTarget, r: BatchRentResult): string {
  let msg = `Set ${r.changed} of ${r.matched} ${ctx.noun} to ${batchPriceText(ctx, target)}.`;
  if (r.skippedCustom) msg += ` ${r.skippedCustom} custom-priced left as-is.`;
  if (r.customOverwritten)
    msg += ` ${r.customOverwritten} custom price${r.customOverwritten === 1 ? "" : "s"} will be overwritten.`;
  if (r.skippedSold) msg += ` ${r.skippedSold} sold skipped.`;
  if (r.clampedHigh) msg += ` Clamped to the ${money(ctx.band.max)} max.`;
  if (r.clampedLow) msg += ` Clamped to the ${money(ctx.band.min)} min.`;
  return msg;
}

// A ladder's body: the rung picker in place of the number machinery. Average
// is the default rung, so the two radios collapse into the one select, and a
// rung never clamps, so the preview has no clamp sentences.

export interface BatchRungCtx {
  /** Plural noun for the kind ("offices"). */
  noun: string;
  /** Singular ("office"), for the lead-in sentence. */
  single: string;
  rungs: readonly PriceRung[];
}

export interface BatchRungState {
  choice: RungChoice;
  only: boolean;
  /** Batch No Rate is armed, two clicks: the first activation relabels the
   *  primary to `Confirm No Rate`, the second applies. Any other change disarms. */
  noRateArmed: boolean;
  previewMsg: string;
  applyDisabled: boolean;
}

export interface BatchRungHandlers {
  onChoiceChange: (e: Event) => void;
  onOnlyChange: (e: Event) => void;
  onApply: () => void;
  onCancel: () => void;
}

/** The preview sentence for a ladder batch. */
export function batchRungPreviewMessage(ctx: BatchRungCtx, choice: RungChoice, r: BatchRentResult): string {
  if (choice === "noRate") {
    return `Take ${r.changed} of ${r.matched} ${ctx.noun} off the market (No Rate). Occupied ${ctx.noun} keep their tenants and charge nothing.`;
  }
  const rung = ctx.rungs[choice];
  let msg = `Set ${r.changed} of ${r.matched} ${ctx.noun} to ${rung.label} (${money(rung.value)}).`;
  if (r.skippedSold) msg += ` ${r.skippedSold} sold skipped.`;
  return msg;
}

export function batchRungTemplate(ctx: BatchRungCtx, state: BatchRungState, h: BatchRungHandlers): ModalView {
  return {
    title: html`Set all ${ctx.noun}`,
    body: html`
      <p class="bp-rung-lead">Set every ${ctx.single} to</p>
      <div class="bp-rung">${rungPickerTemplate({
        id: "bp-rung",
        rungs: ctx.rungs,
        current: state.choice,
        ariaLabel: `Set every ${ctx.single} to`,
        onChange: h.onChoiceChange,
      })}</div>
      <label class="bp-only"><input id="bp-only" type="checkbox" ?checked=${state.only} @change=${h.onOnlyChange} /> Only ${ctx.noun} still on Average</label>
      <p id="bp-preview" class="bp-preview" aria-live="polite">${state.previewMsg || nothing}</p>
      <div class="modal-actions modal-footer">
        <button class="btn primary" id="bp-apply" data-act="apply" ?disabled=${state.applyDisabled} @click=${h.onApply}>${state.noRateArmed ? "Confirm No Rate" : "Apply"}</button>
        <button class="btn" data-act="close" @click=${h.onCancel}>Cancel</button>
      </div>`,
  };
}

export function batchPricingTemplate(
  ctx: BatchPricingCtx,
  state: BatchPricingState,
  h: BatchPricingHandlers,
): ModalView {
  const { noun, priceWord, band } = ctx;
  return {
    title: html`Set all ${noun}`,
    body: html`
      <div class="batch-modes">
        <label><input type="radio" name="bp-mode" value="set" ?checked=${state.mode === "set"} @change=${h.onModeChange} /> Set ${priceWord} to</label>
        <span class="bp-amount"><button type="button" class="btn" data-bp="dec" aria-label="decrease" @click=${h.onDec}>–</button>
          <input id="bp-price" class="field" type="number" inputmode="numeric" .value=${live(state.priceRaw)} min=${band.min} max=${band.max} step=${band.step} ?disabled=${state.mode === "default"} @input=${h.onPriceInput} @change=${h.onPriceChange} />
          <button type="button" class="btn" data-bp="inc" aria-label="increase" @click=${h.onInc}>+</button></span>
        <div class="bp-band">Range ${money(band.min)}–${money(band.max)}</div>
        <label><input type="radio" name="bp-mode" value="default" ?checked=${state.mode === "default"} @change=${h.onModeChange} /> Reset to default (${money(band.default)})</label>
      </div>
      <label class="bp-only"><input id="bp-only" type="checkbox" ?checked=${state.only} @change=${h.onOnlyChange} /> Only ${noun} still on the default price</label>
      <p id="bp-preview" class="bp-preview" aria-live="polite">${state.previewMsg || nothing}</p>
      <div class="modal-actions modal-footer">
        <button class="btn primary" id="bp-apply" data-act="apply" ?disabled=${state.applyDisabled} @click=${h.onApply}>${state.resetArmed ? "Confirm reset" : "Apply"}</button>
        <button class="btn" data-act="close" @click=${h.onCancel}>Cancel</button>
      </div>`,
  };
}
