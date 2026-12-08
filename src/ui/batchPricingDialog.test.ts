import { html, render, nothing } from "lit-html";
import { describe, expect, it, vi } from "vitest";
import type { BatchRentResult, BatchTarget, PriceOptions } from "./batchPricing";
import { showBatchPricingDialog, type BatchPricingDialogCb, type BatchPricingModal } from "./batchPricingDialog";
import type { ModalView } from "./uiModal";
import type { PriceRung } from "./rungPicker";

const BAND: PriceOptions = { shape: "band", band: { default: 10_000, min: 5_000, max: 20_000, step: 1_000 } };
const RUNGS: readonly PriceRung[] = [
  { level: 0, label: "Very Low", value: 2_000 },
  { level: 1, label: "Low", value: 5_000 },
  { level: 2, label: "Average", value: 10_000 },
  { level: 3, label: "High", value: 15_000 },
];
const LADDER: PriceOptions = { shape: "ladder", rungs: RUNGS, noRate: true };

const result = (changed: number): BatchRentResult => ({
  matched: 5,
  eligible: 5,
  changed,
  skippedSold: 0,
  skippedCustom: 0,
  customOverwritten: 0,
  clampedLow: 0,
  clampedHigh: 0,
});

/** A modal that draws into a box on the page, as the game's shell does. */
function fakeModal() {
  const box = document.createElement("div");
  const modal: BatchPricingModal & { box: HTMLElement } = {
    box,
    open: vi.fn((view: ModalView) => {
      document.body.append(box);
      render(html`<h2>${view.title}</h2>${view.body}`, box);
      return box;
    }),
    render: vi.fn((view: ModalView) => render(html`<h2>${view.title}</h2>${view.body}`, box)),
    close: vi.fn(() => {
      render(nothing, box);
      box.remove();
    }),
  };
  return modal;
}

function open(options: PriceOptions, changed = 3, applied: BatchRentResult | null = result(3)) {
  const modal = fakeModal();
  const cb = {
    preview: vi.fn((_t: BatchTarget) => result(changed)),
    apply: vi.fn(() => Promise.resolve(applied)),
    onApplied: vi.fn(),
  } satisfies BatchPricingDialogCb;
  showBatchPricingDialog(modal, { kind: "office", kindLabel: "Office", options }, cb);
  const $ = <T extends Element>(sel: string) => modal.box.querySelector<T>(sel)!;
  return { modal, cb, $ };
}

describe("showBatchPricingDialog on a band", () => {
  it("opens with the default price previewed", () => {
    const { cb, $ } = open(BAND);
    expect(cb.preview).toHaveBeenCalledWith(10_000, { onlyDefaultPriced: false });
    expect($("h2").textContent).toBe("Set all offices");
    expect($("#bp-preview").textContent).toBe("Set 3 of 5 offices to $10,000.");
  });

  it("steps the price and previews again", () => {
    const { cb, $ } = open(BAND);
    $<HTMLButtonElement>('[data-bp="inc"]').click();
    expect(cb.preview).toHaveBeenLastCalledWith(11_000, { onlyDefaultPriced: false });
    expect($<HTMLInputElement>("#bp-price").value).toBe("11000");
  });

  it("snaps a typed price to the band's steps on commit", () => {
    const { cb, $ } = open(BAND);
    const field = $<HTMLInputElement>("#bp-price");
    field.value = "12345";
    field.dispatchEvent(new Event("input"));
    field.dispatchEvent(new Event("change"));
    expect(cb.preview).toHaveBeenLastCalledWith(12_000, { onlyDefaultPriced: false });
  });

  it("turns Apply off when nothing would change", () => {
    const { $ } = open(BAND, 0);
    expect($<HTMLButtonElement>("#bp-apply").disabled).toBe(true);
  });

  it("asks a second click before a reset to default", async () => {
    const { cb, $ } = open(BAND);
    const reset = $<HTMLInputElement>('input[value="default"]');
    reset.checked = true;
    reset.dispatchEvent(new Event("change"));
    $<HTMLButtonElement>("#bp-apply").click();
    expect(cb.apply).not.toHaveBeenCalled();
    expect($("#bp-apply").textContent).toBe("Confirm reset");
    $<HTMLButtonElement>("#bp-apply").click();
    expect(cb.apply).toHaveBeenCalledWith("default", { onlyDefaultPriced: false });
  });

  it("applies once, says what it did and closes", async () => {
    const { cb, modal, $ } = open(BAND);
    $<HTMLButtonElement>("#bp-apply").click();
    $<HTMLButtonElement>("#bp-apply").click();
    await vi.waitFor(() => expect(modal.close).toHaveBeenCalled());
    expect(cb.apply).toHaveBeenCalledOnce();
    expect(cb.onApplied).toHaveBeenCalledWith("Set 3 offices to $10,000.");
  });

  it("names one room in the singular", async () => {
    const { cb, modal, $ } = open(BAND, 1, result(1));
    $<HTMLButtonElement>("#bp-apply").click();
    await vi.waitFor(() => expect(modal.close).toHaveBeenCalled());
    expect(cb.onApplied).toHaveBeenCalledWith("Set 1 office to $10,000.");
  });

  it("closes with no summary when the game refuses", async () => {
    const { cb, modal, $ } = open(BAND, 3, null);
    $<HTMLButtonElement>("#bp-apply").click();
    await vi.waitFor(() => expect(modal.close).toHaveBeenCalled());
    expect(cb.onApplied).not.toHaveBeenCalled();
  });

  it("closes from Cancel", () => {
    const { modal, $ } = open(BAND);
    $<HTMLButtonElement>('[data-act="close"]').click();
    expect(modal.close).toHaveBeenCalled();
  });
});

describe("showBatchPricingDialog on a ladder", () => {
  it("opens on Average", () => {
    const { cb, $ } = open(LADDER);
    expect(cb.preview).toHaveBeenCalledWith(10_000, { onlyDefaultPriced: false });
    expect($<HTMLSelectElement>("#bp-rung").value).toBe("2");
  });

  it("previews a picked rung and names it when applied", async () => {
    const { cb, modal, $ } = open(LADDER);
    const pick = $<HTMLSelectElement>("#bp-rung");
    pick.value = "3";
    pick.dispatchEvent(new Event("change"));
    expect(cb.preview).toHaveBeenLastCalledWith(15_000, { onlyDefaultPriced: false });
    $<HTMLButtonElement>("#bp-apply").click();
    await vi.waitFor(() => expect(modal.close).toHaveBeenCalled());
    expect(cb.onApplied).toHaveBeenCalledWith("Set 3 offices to High ($15,000).");
  });

  it("asks a second click before taking the kind off the market", async () => {
    const { cb, modal, $ } = open(LADDER);
    const pick = $<HTMLSelectElement>("#bp-rung");
    pick.value = "noRate";
    pick.dispatchEvent(new Event("change"));
    $<HTMLButtonElement>("#bp-apply").click();
    expect(cb.apply).not.toHaveBeenCalled();
    expect($("#bp-apply").textContent).toBe("Confirm No Rate");
    $<HTMLButtonElement>("#bp-apply").click();
    await vi.waitFor(() => expect(modal.close).toHaveBeenCalled());
    expect(cb.apply).toHaveBeenCalledWith("noRate", { onlyDefaultPriced: false });
    expect(cb.onApplied).toHaveBeenCalledWith("Took 3 offices off the market (No Rate).");
  });

  it("keeps its choice when the picker commits something that is no rung", () => {
    const { cb, $ } = open(LADDER);
    const pick = $<HTMLSelectElement>("#bp-rung");
    const calls = cb.preview.mock.calls.length;
    pick.dispatchEvent(new Event("change"));
    Object.defineProperty(pick, "value", { value: "junk", configurable: true });
    pick.dispatchEvent(new Event("change"));
    expect(cb.preview.mock.calls.slice(calls).every((c) => c[0] === 10_000)).toBe(true);
  });
});
