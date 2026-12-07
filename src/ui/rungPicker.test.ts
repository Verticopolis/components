import { render } from "lit-html";
import { describe, expect, it, vi } from "vitest";
import { rungOptionLabel, rungPickerTemplate, syncRungSelects, type PriceRung } from "./rungPicker";

const RUNGS: readonly PriceRung[] = [
  { level: 0, label: "Very Low", value: 2_000 },
  { level: 1, label: "Low", value: 6_000 },
  { level: 2, label: "Average", value: 10_000 },
  { level: 3, label: "High", value: 15_000 },
];

function draw(current: 0 | 1 | 2 | 3 | "noRate") {
  const el = document.createElement("div");
  document.body.append(el);
  const onChange = vi.fn();
  render(rungPickerTemplate({ id: "bp-rung", rungs: RUNGS, current, ariaLabel: "Rent level", onChange }), el);
  return { el, onChange, select: el.querySelector<HTMLSelectElement>("#bp-rung")! };
}

describe("rungPicker", () => {
  it("words a rung with its price", () => {
    expect(rungOptionLabel(RUNGS[3])).toBe("High  $15,000");
  });

  it("selects the current rung after sync, and draws No Rate's chip hollow", () => {
    const { el, select } = draw(1);
    syncRungSelects(el);
    expect(select.value).toBe("1");
    expect(el.querySelector(".rung-chip")?.getAttribute("data-rung")).toBe("1");
    const off = draw("noRate");
    syncRungSelects(off.el);
    expect(off.select.value).toBe("noRate");
    expect(off.el.querySelector(".rung-chip")?.getAttribute("data-rung")).toBe("none");
  });

  it("leaves a focused select alone", () => {
    const { el, select } = draw(1);
    syncRungSelects(el);
    select.focus();
    select.value = "3";
    syncRungSelects(el);
    expect(select.value).toBe("3");
    select.blur();
    syncRungSelects(el);
    expect(select.value).toBe("1");
  });

  it("hands a pick to onChange", () => {
    const { select, onChange } = draw(2);
    select.dispatchEvent(new Event("change"));
    expect(onChange).toHaveBeenCalledOnce();
  });
});
