import { render } from "lit-html";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { STOPS_DIALOG_DOM, stopsDialogView, type StopChoice, type StopsDialogOptions } from "./stopsDialog";
import type { ModalView } from "./uiModal";

/** B1 to 5: the lobby fixed, the ends changeable, floor 3 off. */
const SHAFT: readonly StopChoice[] = [
  { floor: 0, label: "Floor B1", served: true, toggles: true },
  { floor: 1, label: "Floor 1 (Lobby)", served: true, toggles: false },
  { floor: 2, label: "Floor 2", served: true, toggles: true },
  { floor: 3, label: "Floor 3", served: false, toggles: true },
  { floor: 4, label: "Floor 4", served: true, toggles: true },
  { floor: 5, label: "Floor 5", served: true, toggles: true },
];

/** The dialog drawn into a host, drawn again on each redraw as the modal does. */
function open(over: Partial<StopsDialogOptions> = {}) {
  const host = document.createElement("div");
  document.body.append(host);
  const draw = (v: ModalView) => render(v.body, host);
  const ok = vi.fn();
  const cancel = vi.fn();
  const view = stopsDialogView({ intro: "Pick the floors.", stops: SHAFT, redraw: draw, ok, cancel, ...over });
  draw(view);
  const boxes = () => [...host.querySelectorAll<HTMLInputElement>(`#${STOPS_DIALOG_DOM.list} input`)];
  const box = (floor: number) => host.querySelector<HTMLInputElement>(`input[data-floor="${floor}"]`)!;
  const press = (act: string) => host.querySelector<HTMLButtonElement>(`button[data-act="${act}"]`)!.click();
  const tick = (floor: number, on: boolean) => {
    box(floor).checked = on;
    box(floor).dispatchEvent(new Event("change"));
  };
  return { host, view, ok, cancel, boxes, box, press, tick };
}

beforeEach(() => document.body.replaceChildren());

describe("the Elevator Stops dialog", () => {
  it("lists every floor top first, checked as the game gave it, with the fixed ones grayed", () => {
    const { view, host, boxes } = open();
    expect(view.title).toBe("Elevator Stops");
    expect(host.textContent).toContain("Pick the floors.");
    expect(boxes().map((b) => b.parentElement!.textContent!.trim())).toEqual([
      "Floor 5",
      "Floor 4",
      "Floor 3",
      "Floor 2",
      "Floor 1 (Lobby)",
      "Floor B1",
    ]);
    expect(boxes().map((b) => b.checked)).toEqual([true, true, false, true, true, true]);
    expect(boxes().map((b) => b.disabled)).toEqual([false, false, false, false, true, false]);
  });

  it("takes the game's title", () => {
    expect(open({ title: "Express Stops" }).view.title).toBe("Express Stops");
  });

  it("hands OK only the floors the player changed, bottom first", () => {
    const { tick, press, ok, cancel } = open();
    tick(5, false);
    tick(3, true);
    tick(0, false);
    tick(2, false);
    tick(2, true);
    press("ok");
    expect(ok).toHaveBeenCalledWith([
      { floor: 0, stop: false },
      { floor: 3, stop: true },
      { floor: 5, stop: false },
    ]);
    expect(cancel).not.toHaveBeenCalled();
  });

  it("hands OK no changes when nothing changed, and Cancel changes nothing", () => {
    const first = open();
    first.press("ok");
    expect(first.ok).toHaveBeenCalledWith([]);
    const second = open();
    second.tick(4, false);
    second.press("cancel");
    expect(second.cancel).toHaveBeenCalledOnce();
    expect(second.ok).not.toHaveBeenCalled();
  });

  it("checks every changeable floor with All, and leaves a fixed one as it was", () => {
    const fixedOff: StopChoice[] = SHAFT.map((s) => (s.floor === 1 ? { ...s, served: false } : s));
    const { press, boxes, ok } = open({ stops: fixedOff });
    press("all");
    expect(boxes().map((b) => b.checked)).toEqual([true, true, true, true, false, true]);
    press("ok");
    expect(ok).toHaveBeenCalledWith([{ floor: 3, stop: true }]);
  });

  it("keeps every second changeable floor with Every Other, the lowest one kept", () => {
    const { press, boxes, ok } = open();
    press("every-other");
    // Changeable bottom up: B1 kept, 2 off, 3 kept, 4 off, 5 kept; the lobby stays.
    expect(boxes().map((b) => b.checked)).toEqual([true, false, true, false, true, true]);
    press("ok");
    expect(ok).toHaveBeenCalledWith([
      { floor: 2, stop: false },
      { floor: 3, stop: true },
      { floor: 4, stop: false },
    ]);
  });

  it("turns All off with nothing to change, and Every Other off with fewer than two", () => {
    const fixed = open({ stops: SHAFT.map((s) => ({ ...s, toggles: false })) });
    const button = (act: string) => fixed.host.querySelector<HTMLButtonElement>(`button[data-act="${act}"]`)!;
    expect(button("all").disabled).toBe(true);
    expect(button("every-other").disabled).toBe(true);
  });
});
