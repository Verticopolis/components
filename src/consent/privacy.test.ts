import { afterEach, describe, expect, it, vi } from "vitest";
import { html, render } from "lit-html";
import { PRIVACY_TEXT, privacyAsked, privacyLink, showPrivacyWindow, type PrivacyWindowOptions } from "./privacy";

const win = () => document.getElementById("privacy-window") as HTMLDialogElement | null;
const act = (name: string) => win()!.querySelector<HTMLElement>(`[data-act="${name}"]`);
const title = () => document.getElementById(win()!.getAttribute("aria-labelledby")!)!.textContent;
const text = () => win()!.textContent!.replace(/\s+/g, " ");

/** A page that keeps what is written to it, read back as a cookie jar. */
function jar(start: Record<string, string> = {}, hostname = "verticopolis.com") {
  const cookies = new Map(Object.entries(start));
  const writes: string[] = [];
  return {
    hostname,
    cookies,
    writes,
    get cookie() {
      return [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(value: string) {
      writes.push(value);
      const [pair] = value.split(";");
      const [name, v] = pair!.split("=");
      if (/Max-Age=0/.test(value)) cookies.delete(name!);
      else cookies.set(name!, v!);
    },
  };
}

function open(opts: PrivacyWindowOptions = {}) {
  return showPrivacyWindow({ browserSaysNo: false, page: jar(), ...opts }, document);
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("the Privacy window, asking", () => {
  it("shows the studio's title, both texts, the links and both answers in order", () => {
    open({ policyHref: "https://gumlark.com/privacy" });
    expect(win()!.open).toBe(true);
    expect(title()).toBe(PRIVACY_TEXT.askTitle);
    expect(text()).toContain(PRIVACY_TEXT.recorded("in the game"));
    expect(text()).toContain(PRIVACY_TEXT.counted);
    expect(text()).toContain(
      "We work out the country from your IP address, and don\u2019t keep the address with our counts.",
    );
    expect(text()).not.toContain("throw the address away");
    const policy = win()!.querySelector("a")!;
    expect(policy.getAttribute("href")).toBe("https://gumlark.com/privacy");
    expect(policy.getAttribute("target")).toBe("_blank");
    expect(act("stop")!.textContent).toBe("Don\u2019t count me");
    // The way out first, the go-ahead last, in the page's own order.
    expect([...win()!.querySelectorAll(".btn[data-act]")].map((b) => b.getAttribute("data-act"))).toEqual([
      "close",
      "no",
      "yes",
    ]);
    expect(text()).not.toContain("\u2014");
  });

  it("names the site's own place, and leaves out the policy link until it is given", () => {
    open({ place: "on this site" });
    expect(text()).toContain("scrolling on this site, to see");
    expect(win()!.querySelector("a")).toBeNull();
  });

  it("says the answer so far", () => {
    open({ page: jar({ "vc-consent": "yes" }) });
    expect(text()).toContain(PRIVACY_TEXT.saidYes);
    document.body.innerHTML = "";
    open({ page: jar({ "vc-consent": "no" }) });
    expect(text()).toContain(PRIVACY_TEXT.saidNo);
    document.body.innerHTML = "";
    open();
    expect(win()!.querySelector('[role="status"]')!.textContent).toBe("");
  });

  it.each(["yes", "no"] as const)("keeps %s, closes, then tells the site", (answer) => {
    const page = jar();
    const onAnswer = vi.fn(() => expect(win()).toBeNull());
    open({ page, onAnswer });
    act(answer)!.click();
    expect(page.cookies.get("vc-consent")).toBe(answer);
    expect(onAnswer).toHaveBeenCalledWith(answer);
  });

  it("makes both answers the same size, and 44px to tap with the links and the ✕ on a touch screen", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q === "(pointer: coarse)" }));
    open();
    for (const name of ["yes", "no"]) {
      expect(act(name)!.style.minWidth).toBe("7em");
      expect(act(name)!.style.minHeight).toBe("44px");
    }
    expect(act("stop")!.style.minHeight).toBe("44px");
    // The ✕ keeps its small look; window.css gives .tap-reach a 44px halo on a touch screen.
    expect(act("close")!.classList.contains("tap-reach")).toBe(true);
  });
});

describe("closing the Privacy window", () => {
  it.each([
    ["the ✕", () => act("close")!.click()],
    ["Escape", () => win()!.dispatchEvent(new Event("cancel", { cancelable: true }))],
    ["a tap outside", () => win()!.dispatchEvent(new MouseEvent("click", { bubbles: true }))],
    ["close()", () => handle.close()],
  ])("leaves the answer as it was after %s and hands focus back", (_how, closeIt) => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    const page = jar({ "vc-consent": "no" });
    const onClose = vi.fn();
    handle = open({ page, onClose });
    expect(document.activeElement).toBe(act("close"));
    closeIt();
    expect(win()).toBeNull();
    expect(page.writes).toEqual([]);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("brings back the open window instead of drawing a second", () => {
    const first = open();
    const second = open();
    expect(second.dialog).toBe(first.dialog);
    expect(document.querySelectorAll("#privacy-window")).toHaveLength(1);
    second.close();
    expect(win()).toBeNull();
  });
});

let handle: ReturnType<typeof open>;

describe("Don't count me and Count me again", () => {
  it("keeps the choice, forgets the answer, shows the stopped state and tells the site", () => {
    const page = jar({ "vc-consent": "yes", ph_phc_abc_posthog: "x" });
    const onStop = vi.fn();
    open({ page, onStop });
    act("stop")!.click();
    expect(page.cookies.get("vc-dont-count")).toBe("yes");
    expect(page.cookies.has("vc-consent")).toBe(false);
    expect(page.cookies.has("ph_phc_abc_posthog")).toBe(false);
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(title()).toBe(PRIVACY_TEXT.notCountedTitle);
    expect(text()).toContain(PRIVACY_TEXT.stopped);
    expect(text()).not.toContain(PRIVACY_TEXT.counted);
    expect(act("yes")).toBeNull();
    expect(act("stop")).toBeNull();
    expect(document.activeElement).toBe(act("again"));
  });

  it("removes a recording ID the site's recorder writes again while it stops", () => {
    const page = jar({});
    open({ page, onStop: () => (page.cookie = "ph_phc_abc_posthog=late; Path=/") });
    act("stop")!.click();
    expect(page.cookies.has("ph_phc_abc_posthog")).toBe(false);
  });

  it("opens on the stopped state on a later visit, and Count me again starts a fresh page", () => {
    const page = jar({ "vc-dont-count": "yes" });
    const onCountAgain = vi.fn(() => expect(win()).toBeNull());
    open({ page, onCountAgain });
    expect(title()).toBe(PRIVACY_TEXT.notCountedTitle);
    act("again")!.click();
    expect(page.cookies.has("vc-dont-count")).toBe(false);
    expect(onCountAgain).toHaveBeenCalledTimes(1);
  });

  it("reloads the page on Count me again when the site names no hook", () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload, hash: "" });
    open({ page: jar({ "vc-dont-count": "yes" }) });
    act("again")!.click();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe("a browser that asks sites not to track", () => {
  it("says why, offers no way to turn counting on and asks nothing", () => {
    open({ browserSaysNo: true, page: jar({ "vc-consent": "yes" }) });
    expect(title()).toBe(PRIVACY_TEXT.notCountedTitle);
    expect(text()).toContain(PRIVACY_TEXT.browser);
    for (const name of ["again", "stop", "yes", "no"]) expect(act(name)).toBeNull();
    expect(text()).not.toContain(PRIVACY_TEXT.saidYes);
  });
});

describe("privacyLink and privacyAsked", () => {
  it("draws a one-word button that opens the window", () => {
    const opened = vi.fn();
    const host = document.createElement("p");
    document.body.append(host);
    render(html`You can change this under ${privacyLink(opened)}.`, host);
    const button = host.querySelector("button")!;
    expect(button.textContent).toBe("Privacy");
    expect(button.getAttribute("type")).toBe("button");
    button.click();
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("reads #privacy in the address, and nothing else", () => {
    expect(privacyAsked("#privacy")).toBe(true);
    expect(privacyAsked("")).toBe(false);
    expect(privacyAsked("#privacy-more")).toBe(false);
  });
});
