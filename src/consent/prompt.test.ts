import { afterEach, describe, expect, it, vi } from "vitest";
import { showConsentPrompt, type ConsentPrompt } from "./prompt";

function prompt(onAnswer = vi.fn(), bottom?: number): ConsentPrompt {
  return {
    id: "consent-prompt",
    title: "Help improve Verticopolis",
    question: "Can we record how you play?",
    paragraphs: ["First line.", "Second line."],
    privacyHref: "https://verticopolis.com/help/privacy/",
    onAnswer,
    bottom,
  };
}

const box = () => document.getElementById("consent-prompt");
const press = (act: string) => box()!.querySelector<HTMLButtonElement>(`[data-act="${act}"]`)!.click();

afterEach(() => {
  document.body.innerHTML = "";
});

describe("showConsentPrompt", () => {
  it("shows a labeled dialog with the question, the caller's text, the privacy link and both buttons", () => {
    showConsentPrompt(prompt(), document);
    const el = box()!;
    expect(el.getAttribute("role")).toBe("dialog");
    expect(document.getElementById(el.getAttribute("aria-labelledby")!)!.textContent).toBe("Help improve Verticopolis");
    expect(el.querySelector("b")!.textContent).toBe("Can we record how you play?");
    expect([...el.querySelectorAll("p")].slice(1).map((p) => p.textContent)).toEqual(["First line.", "Second line."]);
    const link = el.querySelector("a")!;
    expect(link.getAttribute("href")).toBe("https://verticopolis.com/help/privacy/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(el.querySelector('[data-act="yes"]')!.textContent).toBe("OK");
    expect(el.querySelector('[data-act="no"]')!.textContent).toBe("No thanks");
    // The studio's button order: No thanks first, OK last, in the page's own order.
    expect([...el.querySelectorAll("[data-act]")].map((b) => b.getAttribute("data-act"))).toEqual(["no", "yes"]);
    expect(el.querySelector("[autofocus]")).toBeNull();
    for (const act of ["yes", "no"]) {
      expect(el.querySelector<HTMLElement>(`[data-act="${act}"]`)!.style.minWidth).toBe("7em");
      expect(el.querySelector<HTMLElement>(`[data-act="${act}"]`)!.style.minHeight).toBe("");
    }
  });

  it("draws no row link when the text links the Privacy window instead", () => {
    const { privacyHref: _left, ...rest } = prompt();
    showConsentPrompt(rest, document);
    expect(box()!.querySelector("a")).toBeNull();
    expect([...box()!.querySelectorAll("[data-act]")].map((b) => b.getAttribute("data-act"))).toEqual(["no", "yes"]);
  });

  it("makes both answers and the ✕ 44px to tap on a touch screen", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q === "(pointer: coarse)" }));
    try {
      showConsentPrompt(prompt(), document);
      for (const act of ["yes", "no"]) {
        expect(box()!.querySelector<HTMLElement>(`[data-act="${act}"]`)!.style.minHeight).toBe("44px");
      }
      // The ✕ keeps its small look; window.css gives .tap-reach a 44px halo on a touch screen.
      expect(box()!.querySelector('[aria-label="Close"]')!.classList.contains("tap-reach")).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("sits the given distance above the bottom edge", () => {
    showConsentPrompt(prompt(vi.fn(), 40), document);
    expect(box()!.getAttribute("style")).toContain("bottom:40px");
  });

  it.each([
    ["yes", "yes"],
    ["no", "no"],
  ])("answers %s once and takes the window down", (act, expected) => {
    const onAnswer = vi.fn();
    showConsentPrompt(prompt(onAnswer), document);
    press(act);
    expect(onAnswer).toHaveBeenCalledWith(expected);
    expect(box()).toBeNull();
  });

  it("reads the ✕ as close", () => {
    const onAnswer = vi.fn();
    showConsentPrompt(prompt(onAnswer), document);
    box()!.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click();
    expect(onAnswer).toHaveBeenCalledWith("close");
  });

  it("reads Escape as close and ignores other keys", () => {
    const onAnswer = vi.fn();
    showConsentPrompt(prompt(onAnswer), document);
    box()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onAnswer).not.toHaveBeenCalled();
    box()!
      .querySelector<HTMLButtonElement>('[data-act="yes"]')!
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onAnswer).toHaveBeenCalledWith("close");
    expect(box()).toBeNull();
  });

  it("shows one window at a time and takes it down unanswered", () => {
    const onAnswer = vi.fn();
    showConsentPrompt(prompt(onAnswer), document);
    const takeDown = showConsentPrompt(prompt(onAnswer), document);
    expect(document.querySelectorAll("#consent-prompt")).toHaveLength(1);
    takeDown();
    expect(box()).toBeNull();
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it("answers nothing after its own take-down", () => {
    const onAnswer = vi.fn();
    const takeDown = showConsentPrompt(prompt(onAnswer), document);
    const yes = box()!.querySelector<HTMLButtonElement>('[data-act="yes"]')!;
    takeDown();
    yes.click();
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
