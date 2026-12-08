import { html, render } from "lit-html";
import { describe, expect, it, vi } from "vitest";
import { catalogFor } from "../tests/catalogFixture";
import {
  roomEditorTemplate,
  type RoomEditAction,
  type RoomEditorFacts,
  type RoomEditorOptions,
  type RoomPrice,
} from "./roomEditor";
import type { PriceRung } from "./rungPicker";

const classic = catalogFor("classic");
const modern = catalogFor("modern");

const ALL: ReadonlySet<RoomEditAction> = new Set<RoomEditAction>([
  "rename",
  "price",
  "batchKind",
  "ticketPrice",
  "changeVariety",
  "sell",
]);

const RUNGS: readonly PriceRung[] = [
  { level: 0, label: "Very Low", value: 2_000 },
  { level: 1, label: "Low", value: 6_000 },
  { level: 2, label: "Average", value: 10_000 },
  { level: 3, label: "High", value: 15_000 },
];

const condo: RoomEditorFacts = {
  id: 7,
  kind: "condo",
  floor: 4,
  state: "empty",
  satisfaction: 0.5,
  occupants: 0,
  customersIn: null,
  residents: null,
  workersComing: null,
  label: "Condominium",
  subtype: null,
  served: true,
  reachable: true,
};

const BAND: RoomPrice = { label: "Sale price", value: "$150,000", control: { shape: "band", noun: "price" } };

function draw(u: RoomEditorFacts, over: Partial<RoomEditorOptions> = {}, catalog = modern) {
  const act = vi.fn();
  const close = vi.fn();
  const el = document.createElement("div");
  const opts: RoomEditorOptions = {
    offers: ALL,
    hour: 10,
    price: BAND,
    resale: 40_000,
    accessLine: true,
    act,
    close,
    ...over,
  };
  render(roomEditorTemplate(u, catalog, opts), el);
  const field = (name: string) => el.querySelector(`[data-field="${name}"]`)?.textContent?.trim();
  const buttons = () => [...el.querySelectorAll<HTMLButtonElement>("button[data-edit]")].map((b) => b.dataset.edit);
  const press = (action: string) => el.querySelector<HTMLButtonElement>(`button[data-edit="${action}"]`)!.click();
  return { el, act, close, field, buttons, press };
}

describe("roomEditorTemplate", () => {
  it("draws a condo's facts and the game's price line", () => {
    const { el, field } = draw(condo);
    expect(el.querySelector(".win-title")?.textContent).toContain("Condominium");
    expect(el.textContent).toContain("Floor 4");
    expect(field("status")).toBe("empty");
    expect(field("occupants")).toBe("0/3");
    expect(field("served")).toBe("Yes");
    expect(field("eval")).toBe("50%");
    expect(field("rent")).toBe("$150,000");
    expect(el.textContent).toContain("Sale price");
    expect(el.textContent).toContain("$40,000");
  });

  it("offers rename, the price steps, set all and sell, and hands each to act", () => {
    const { buttons, press, act } = draw(condo);
    expect(buttons()).toEqual(["rename", "rentDown", "rentUp", "batchKind", "sell"]);
    for (const action of ["rename", "rentDown", "rentUp", "batchKind", "sell"]) press(action);
    expect(act.mock.calls.map((c) => c[0])).toEqual(["rename", "rentDown", "rentUp", "batchKind", "sell"]);
  });

  it("names the Set all button after the kind", () => {
    const { el } = draw(condo);
    expect(el.querySelector('[data-edit="batchKind"]')?.textContent).toBe("Set all condominiums…");
  });

  it("leaves out what the game does not offer", () => {
    const { buttons, el } = draw(condo, { offers: new Set<RoomEditAction>(["rename"]) });
    expect(buttons()).toEqual(["rename"]);
    expect(el.querySelector("#ed-name")).not.toBeNull();
  });

  it("keeps the price line but shows no control when the price cannot change", () => {
    const { buttons, field } = draw(condo, { price: { label: "Sale price", value: "$150,000", control: null } });
    expect(field("rent")).toBe("$150,000");
    expect(buttons()).toEqual(["rename", "sell"]);
  });

  it("draws no price row for a kind the game does not price", () => {
    const { field, buttons } = draw({ ...condo, kind: "security", label: "Security" }, { price: null });
    expect(field("rent")).toBeUndefined();
    expect(buttons()).toEqual(["sell"]);
  });

  it("draws the rung picker on a ladder and hands a pick to act", () => {
    const price: RoomPrice = {
      label: "Quarterly rent",
      value: "$10,000",
      control: { shape: "ladder", rungs: RUNGS, current: 2, ariaLabel: "Rent level", locked: false },
    };
    const { el, act, buttons } = draw({ ...condo, kind: "office", label: "Office" }, { price }, classic);
    const select = el.querySelector<HTMLSelectElement>("#ed-rung")!;
    expect(select.dataset.current).toBe("2");
    expect(select.disabled).toBe(false);
    expect([...select.options].map((o) => o.textContent)).toEqual([
      "Very Low  $2,000",
      "Low  $6,000",
      "Average  $10,000",
      "High  $15,000",
      "──────",
      "No Rate",
    ]);
    select.dispatchEvent(new Event("change"));
    expect(act).toHaveBeenCalledWith("rung");
    expect(buttons()).toEqual(["rename", "batchKind", "sell"]);
  });

  it("turns the picker off and drops Set all while the price is locked", () => {
    const price: RoomPrice = {
      label: "Sale price",
      value: "$150,000",
      control: { shape: "ladder", rungs: RUNGS, current: 2, ariaLabel: "Sale price level", locked: true },
    };
    const { el, buttons } = draw({ ...condo, state: "occupied" }, { price }, classic);
    expect(el.querySelector<HTMLSelectElement>("#ed-rung")!.disabled).toBe(true);
    expect(buttons()).toEqual(["rename", "sell"]);
  });

  it("says No route where the floor connects but people cannot finish the trip", () => {
    expect(draw({ ...condo, reachable: false }).field("served")).toBe("No route");
    expect(draw({ ...condo, served: false }).field("served")).toBe("No");
    expect(draw({ ...condo, reachable: false }, { accessLine: false }).field("served")).toBe("Yes");
  });

  it("folds the problem lines in on a phone, where the access line replaces the row", () => {
    const { field } = draw(condo, { mobile: true, diag: [html`<div>No elevator reaches this floor.</div>`] });
    expect(field("served")).toBeUndefined();
    expect(field("diagnostics")).toBe("No elevator reaches this floor.");
    expect(draw(condo, { mobile: true, diag: [] }).el.querySelector('[data-field="diagnostics"]')).toBeNull();
    const kept = draw({ ...condo, kind: "security" }, { mobile: true, accessLine: false, price: null });
    expect(kept.field("served")).toBe("Yes");
  });

  it("counts a venue's customers, closed outside its hours", () => {
    const shop: RoomEditorFacts = {
      ...condo,
      kind: "fastFood",
      state: "occupied",
      customersIn: 12,
      subtype: "Ice Cream",
    };
    const open = draw(shop, { price: null, hour: 12 });
    expect(open.field("customers")).toBe("12");
    expect(open.el.querySelector(".win-title")?.textContent).toContain("Ice Cream");
    expect(open.buttons()).toEqual(["changeVariety", "sell"]);
    expect(draw(shop, { price: null, hour: 3 }).field("customers")).toBe("12 (closed)");
  });

  it("draws a theater's rows, films, rebook and ticket buttons from the game", () => {
    const cinema: RoomEditorFacts = { ...condo, kind: "cinema", state: "occupied", customersIn: 4 };
    const { el, buttons, field, press, act } = draw(cinema, {
      price: null,
      cinema: {
        facts: [
          { label: "Screen 1", value: "Blockbuster, 2 days", field: "showing" },
          { label: "Screen 2", value: "Classic, 1 day", field: "showing2" },
        ],
        screens: [
          {
            heading: "Book a film on screen 1",
            films: [{ action: "film:blockbuster:0", label: "Blockbuster ($150,000)" }],
            rebook: { action: "filmPolicy:0", label: "Screen 1 auto-rebook: Off ▸" },
          },
          { heading: "Book a film on screen 2", films: [], rebook: null },
        ],
        ticket: { action: "ticketPrice", label: "Ticket price: Standard ▸" },
      },
    });
    expect(field("showing")).toBe("Blockbuster, 2 days");
    expect(field("showing2")).toBe("Classic, 1 day");
    expect(el.textContent).toContain("Book a film on screen 1");
    expect(el.textContent).not.toContain("Book a film on screen 2");
    expect(buttons()).toEqual(["film:blockbuster:0", "filmPolicy:0", "ticketPrice", "sell"]);
    press("film:blockbuster:0");
    expect(act).toHaveBeenCalledWith("film:blockbuster:0");
  });

  it("warns on a gutted room instead of a resale value", () => {
    const { el } = draw({ ...condo, state: "gutted" });
    expect(el.textContent).toContain("Scrap value");
    expect(el.textContent).toContain("Gutted: bulldoze and rebuild.");
    expect(el.textContent).not.toContain("Resale value");
  });

  it("says a basement floor as a basement", () => {
    expect(draw({ ...condo, floor: -1 }).el.textContent).toContain("Basement 2");
  });

  it("calls close from the ✕", () => {
    const { el, close } = draw(condo);
    el.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.click();
    expect(close).toHaveBeenCalledOnce();
  });
});
