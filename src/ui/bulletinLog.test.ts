import { describe, expect, it } from "vitest";
import { render } from "lit-html";
import { BulletinLog, bulletinWellTemplate, type BulletinEntry } from "./bulletinLog";

function well(): HTMLElement {
  const host = document.createElement("div");
  render(bulletinWellTemplate(), host);
  return host.querySelector<HTMLElement>(".bulletin-log")!;
}

const texts = (el: HTMLElement) => Array.from(el.querySelectorAll(".log-line"), (l) => l.textContent);
const line = (text: string, kind: BulletinEntry["kind"] = "info"): BulletinEntry => ({ text, kind });

describe("BulletinLog", () => {
  it("draws a polite log well", () => {
    const el = well();
    expect(el.getAttribute("role")).toBe("log");
    expect(el.getAttribute("aria-live")).toBe("polite");
  });

  it("shows the newest line on top, across a reset and later batches", () => {
    const el = well();
    const log = new BulletinLog(el);
    log.reset([line("one"), line("two")]);
    log.add([line("three"), line("four")]);
    expect(texts(el)).toEqual(["four", "three", "two", "one"]);
    expect(log.newest?.text).toBe("four");
  });

  it("colors each line by its kind", () => {
    const el = well();
    new BulletinLog(el).reset([line("a", "good"), line("b", "bad"), line("c", "money"), line("d")]);
    expect(Array.from(el.children, (c) => c.className)).toEqual([
      "log-line info",
      "log-line money",
      "log-line bad",
      "log-line good",
    ]);
  });

  it("keeps engine text as text and swaps a known leading emoji for its icon", () => {
    const el = well();
    new BulletinLog(el).reset([line("💰 <b>Treasure</b> found", "money")]);
    const drawn = el.firstElementChild as HTMLElement;
    expect(drawn.querySelector("b")).toBeNull();
    expect(drawn.querySelector("svg")).not.toBeNull();
    expect(drawn.textContent).toContain("<b>Treasure</b> found");
  });

  it("holds the drawn lines at its cap and drops the oldest", () => {
    const el = well();
    const log = new BulletinLog(el, 3);
    log.reset([line("1"), line("2")]);
    log.add([line("3"), line("4"), line("5")]);
    expect(texts(el)).toEqual(["5", "4", "3"]);
    expect(log.size).toBe(3);
  });

  it("keeps the lines it already drew when a batch arrives", () => {
    const el = well();
    const log = new BulletinLog(el);
    log.reset([line("old")]);
    const first = el.firstElementChild;
    log.add([line("new")]);
    expect(el.lastElementChild).toBe(first);
  });

  /** Lay the well's lines out 10 px apart, as a browser would. */
  function layOut(el: HTMLElement): void {
    for (const child of Array.from(el.children))
      Object.defineProperty(child, "offsetTop", {
        configurable: true,
        get: () => Array.prototype.indexOf.call(el.children, child) * 10,
      });
  }

  describe("BulletinLog scrolled back", () => {
    it("keeps the reader on the same lines as new ones arrive above", () => {
      const el = well();
      const log = new BulletinLog(el);
      log.reset([line("1"), line("2"), line("3")]);
      layOut(el);
      el.scrollTop = 15;
      log.add([line("4"), line("5")]);
      expect(el.scrollTop).toBe(35);
    });

    it("still keeps the reader in place once the log is full and old lines drop", () => {
      const el = well();
      const log = new BulletinLog(el, 3);
      log.reset([line("1"), line("2"), line("3")]);
      layOut(el);
      el.scrollTop = 15;
      log.add([line("4"), line("5")]);
      expect(texts(el)).toEqual(["5", "4", "3"]);
      expect(el.scrollTop).toBe(35);
    });

    it("leaves the reader where they were when a batch replaces every line", () => {
      const el = well();
      const log = new BulletinLog(el, 2);
      log.reset([line("1"), line("2")]);
      layOut(el);
      el.scrollTop = 5;
      log.add([line("3"), line("4"), line("5")]);
      expect(el.scrollTop).toBe(5);
    });

    it("hands out the newest line as text and kind only", () => {
      const log = new BulletinLog(well());
      log.reset([line("a", "good")]);
      expect(log.newest).toEqual({ text: "a", kind: "good" });
    });
  });

  it("opens a reset on the newest line and ignores an empty batch", () => {
    const el = well();
    const log = new BulletinLog(el);
    el.scrollTop = 25;
    log.reset([line("a")]);
    expect(el.scrollTop).toBe(0);
    log.add([]);
    expect(texts(el)).toEqual(["a"]);
  });
});
