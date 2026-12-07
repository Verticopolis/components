import {
  batchPricingTemplate,
  batchPriceText,
  batchPreviewMessage,
  batchRungTemplate,
  batchRungPreviewMessage,
  type BatchPricingState,
  type BatchPricingCtx,
  type BatchRungCtx,
  type BatchRungState,
  type BatchRungHandlers,
  type BatchTarget,
  type BatchRentOptions,
  type BatchRentResult,
  type PriceOptions,
} from "./batchPricing";
import { syncRungSelects, type PriceRung } from "./rungPicker";
import type { FacilityKind } from "../render/renderModel";
import type { ModalShell } from "./uiModal";
import { groupDigits } from "./format";

/**
 * The Set all dialog's controllers: the band's, with its number field, and
 * the ladder's, with the rung picker and a two-click No Rate. Each keeps the
 * dialog's state, asks the game for a preview on every change, and draws the
 * body again (`batchPricing.ts`). The game runs the batch.
 */

/** The modal the dialog opens in. */
export type BatchPricingModal = Pick<ModalShell, "open" | "render" | "close">;

/** The kind the dialog prices. */
export interface BatchPricingDialogCtx {
  kind: FacilityKind;
  kindLabel: string;
  options: PriceOptions;
}

/** What the game does for the dialog. `apply` resolves once the game's
 *  simulation has answered, and to null when it refused (the game has said
 *  why), when the dialog closes with no summary. */
export interface BatchPricingDialogCb {
  preview: (target: BatchTarget, opts: BatchRentOptions) => BatchRentResult;
  apply: (target: BatchTarget, opts: BatchRentOptions) => Promise<BatchRentResult | null>;
  onApplied: (summary: string) => void;
}

/** Open the Set all dialog for one priced kind, a ladder's or a band's by
 *  the shape of its price options. Apply is off when nothing would change. */
export function showBatchPricingDialog(
  ui: BatchPricingModal,
  ctx: BatchPricingDialogCtx,
  cb: BatchPricingDialogCb,
): void {
  const { kind } = ctx;
  const single = ctx.kindLabel.toLowerCase();
  const noun = single + "s";
  /** The kind's name for `n` rooms in a summary: one condominium, two condominiums. */
  const rooms = (n: number) => `${n} ${n === 1 ? single : noun}`;
  if (ctx.options.shape === "ladder") {
    return showBatchRungDialog(ui, noun, single, ctx.options.rungs, cb);
  }
  const band = ctx.options.band;
  const priceWord = kind === "condo" ? "price" : "rent";
  const tctx: BatchPricingCtx = { noun, priceWord, band };
  // Snap a typed price to the band's step grid, so batch matches the ± adjuster's
  // granularity (a typed 12,345 becomes 12,000 for a $1,000-step office).
  const snap = (v: number) => {
    const stepped = Math.round((v - band.min) / band.step) * band.step + band.min;
    return Math.max(band.min, Math.min(band.max, stepped));
  };
  const clampStep = (v: number) => Math.max(band.min, Math.min(band.max, v));
  // The dialog's whole visible state. Every event mutates this and re-renders,
  // replacing the old hand-written refresh() that mutated the DOM in place.
  const state: BatchPricingState = {
    mode: "set",
    priceRaw: String(band.default),
    only: false,
    resetArmed: false,
    previewMsg: "",
    applyDisabled: false,
  };
  let applying = false;
  const targetOf = (): BatchTarget => (state.mode === "default" ? "default" : snap(Number(state.priceRaw) || 0));
  const optsOf = (): BatchRentOptions => ({ onlyDefaultPriced: state.only });
  // Recompute the honest preview sentence and the Apply-disabled flag from state
  // (the game's own preview), so the render is a pure view of `state`.
  const recompute = () => {
    const t = targetOf();
    const r = cb.preview(t, optsOf());
    state.previewMsg = batchPreviewMessage(tctx, t, r);
    state.applyDisabled = r.changed === 0;
  };
  // Redraw the whole dialog from `state`; lit patches in place. Never once
  // another dialog has taken the modal, which this view would overwrite.
  function rerender(): void {
    if (box.isConnected) ui.render(batchPricingTemplate(tctx, state, handlers));
  }
  // Any input disarms a pending bulk reset (as the old refresh() did), then
  // re-previews and re-renders.
  const afterInput = () => {
    state.resetArmed = false;
    recompute();
    rerender();
  };
  const step = (dir: 1 | -1) => {
    state.priceRaw = String(clampStep((Number(state.priceRaw) || 0) + dir * band.step));
    afterInput();
  };
  const handlers = {
    onDec: () => step(-1),
    onInc: () => step(1),
    onPriceInput: (e: Event) => {
      state.priceRaw = (e.target as HTMLInputElement).value;
      afterInput();
    },
    // On commit (blur/Enter), normalize the field to the snapped value it will
    // actually apply, so the input never shows a number different from the result.
    onPriceChange: () => {
      if (state.mode !== "default") state.priceRaw = String(snap(Number(state.priceRaw) || 0));
      afterInput();
    },
    onModeChange: (e: Event) => {
      state.mode = (e.target as HTMLInputElement).value === "default" ? "default" : "set";
      afterInput();
    },
    onOnlyChange: (e: Event) => {
      state.only = (e.target as HTMLInputElement).checked;
      afterInput();
    },
    onApply: () => {
      // A bulk reset clears everyone's custom price, require a confirming click.
      if (state.mode === "default" && !state.resetArmed) {
        state.resetArmed = true;
        rerender();
        return;
      }
      // One apply at a time: a second click while the game answers is dropped.
      if (applying) return;
      applying = true;
      const target = targetOf();
      // The player may close the dialog while the game answers: a late
      // answer is not announced, and a failed apply still closes it.
      return cb
        .apply(target, optsOf())
        .then((r) => {
          if (r && box.isConnected) cb.onApplied(`Set ${rooms(r.changed)} to ${batchPriceText(tctx, target)}.`);
        })
        .finally(() => box.isConnected && ui.close());
    },
    onCancel: () => ui.close(),
  };
  recompute();
  const box = ui.open(batchPricingTemplate(tctx, state, handlers));
}

/** The Classic (ladder) batch-pricing body: one rung picker in place of the
 *  number machinery, the only-on-Average filter, the honest preview, and the
 *  armed two-click confirm for a kind-wide No Rate (the one heavyweight choice
 *  in this dialog). */
function showBatchRungDialog(
  ui: BatchPricingModal,
  noun: string,
  single: string,
  rungs: readonly PriceRung[],
  cb: BatchPricingDialogCb,
): void {
  const tctx: BatchRungCtx = { noun, single, rungs };
  const rooms = (n: number) => `${n} ${n === 1 ? single : noun}`;
  // Opens on Average, the default rung, so Apply-with-no-thought is the
  // reset-to-default the old dialog's second radio offered.
  const state: BatchRungState = {
    choice: 2,
    only: false,
    noRateArmed: false,
    previewMsg: "",
    applyDisabled: false,
  };
  let applying = false;
  const targetOf = (): BatchTarget => (state.choice === "noRate" ? "noRate" : rungs[state.choice].value);
  const optsOf = (): BatchRentOptions => ({ onlyDefaultPriced: state.only });
  const recompute = () => {
    const r = cb.preview(targetOf(), optsOf());
    state.previewMsg = batchRungPreviewMessage(tctx, state.choice, r);
    state.applyDisabled = r.changed === 0;
  };
  function rerender(): void {
    if (box.isConnected) ui.render(batchRungTemplate(tctx, state, handlers));
    // Post-render selection write (see rungPicker.ts): options must be
    // attached before a select's value can be set reliably.
    syncRungSelects(box);
  }
  // Any change disarms a pending No Rate confirm, then re-previews.
  const afterInput = () => {
    state.noRateArmed = false;
    recompute();
    rerender();
  };
  const handlers: BatchRungHandlers = {
    onChoiceChange: (e: Event) => {
      const v = (e.target as HTMLSelectElement).value;
      if (v === "noRate") {
        state.choice = "noRate";
      } else {
        // Bounds-guard like the editor's rung handler: a nonconforming picker
        // that commits the disabled divider (or junk) must not store NaN and
        // blow up targetOf's rung lookup. Keep the held choice and re-render,
        // whose selection sync snaps the select back onto it.
        const idx = Number(v);
        if (!Number.isInteger(idx) || idx < 0 || idx >= rungs.length) {
          rerender();
          return;
        }
        state.choice = idx as 0 | 1 | 2 | 3;
      }
      afterInput();
    },
    onOnlyChange: (e: Event) => {
      state.only = (e.target as HTMLInputElement).checked;
      afterInput();
    },
    onApply: () => {
      // Taking a whole kind off the market is armed: first activation relabels
      // the primary to "Confirm No Rate", the second applies.
      if (state.choice === "noRate" && !state.noRateArmed) {
        state.noRateArmed = true;
        rerender();
        return;
      }
      if (applying) return;
      applying = true;
      const choice = state.choice;
      return cb
        .apply(targetOf(), optsOf())
        .then((r) => {
          if (!r || !box.isConnected) return;
          const summary =
            choice === "noRate"
              ? `Took ${rooms(r.changed)} off the market (No Rate).`
              : `Set ${rooms(r.changed)} to ${rungs[choice].label} ($${groupDigits(rungs[choice].value)}).`;
          cb.onApplied(summary);
        })
        .finally(() => box.isConnected && ui.close());
    },
    onCancel: () => ui.close(),
  };
  recompute();
  const box = ui.open(batchRungTemplate(tctx, state, handlers));
  syncRungSelects(box); // initial selection, post-attach (see rungPicker.ts)
}
