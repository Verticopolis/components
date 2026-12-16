import { afterEach, describe, expect, it } from "vitest";
import { html, render } from "lit-html";
import { tabStops, wrapTab } from "./tabWrap";

function root() {
  const el = document.createElement("div");
  document.body.append(el);
  render(
    html`<input id="a" /><button id="off" disabled>Off</button><button id="x" tabindex="-1">✕</button>
      <span hidden><button id="gone">Gone</button></span>
      <input type="radio" name="r" id="r1" /><input type="radio" name="r" id="r2" checked />
      <select id="s"></select><button id="b">OK</button>`,
    el,
  );
  return el;
}

const tab = (shift = false) => new KeyboardEvent("keydown", { key: "Tab", shiftKey: shift, cancelable: true });
const byId = (id: string) => document.getElementById(id) as HTMLElement;

afterEach(() => (document.body.innerHTML = ""));

describe("tabStops", () => {
  it("lists what Tab stops on: no disabled, hidden or tabindex -1 control, and one radio per group", () => {
    expect(tabStops(root()).map((el) => el.id)).toEqual(["a", "r2", "s", "b"]);
  });

  it("stops on a group's first radio when none is checked", () => {
    const el = root();
    (byId("r2") as HTMLInputElement).checked = false;
    expect(tabStops(el).map((e) => e.id)).toEqual(["a", "r1", "s", "b"]);
  });

  it("skips a control CSS hides, and the controls of a disabled fieldset", () => {
    const el = root();
    byId("b").checkVisibility = () => false;
    const set = document.createElement("fieldset");
    set.disabled = true;
    set.innerHTML = `<input id="inset" />`;
    el.append(set);
    expect(tabStops(el).map((e) => e.id)).toEqual(["a", "r2", "s"]);
  });
});

describe("wrapTab", () => {
  it("takes Tab from the last stop to the first, and Shift+Tab from the first to the last", () => {
    const el = root();
    byId("b").focus();
    const forward = tab();
    wrapTab(el, forward);
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId("a"));
    const back = tab(true);
    wrapTab(el, back);
    expect(back.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId("b"));
  });

  it("leaves Tab between two stops to the browser", () => {
    const el = root();
    byId("a").focus();
    const forward = tab();
    wrapTab(el, forward);
    expect(forward.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(byId("a"));
  });

  it("leaves a Tab another handler took", () => {
    const el = root();
    byId("b").focus();
    const taken = tab();
    taken.preventDefault();
    wrapTab(el, taken);
    expect(document.activeElement).toBe(byId("b"));
  });

  it("brings the focus in when it is outside, and ignores other keys", () => {
    const el = root();
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    wrapTab(el, tab());
    expect(document.activeElement).toBe(byId("a"));
    const enter = new KeyboardEvent("keydown", { key: "Enter", cancelable: true });
    wrapTab(el, enter);
    expect(enter.defaultPrevented).toBe(false);
  });
});
