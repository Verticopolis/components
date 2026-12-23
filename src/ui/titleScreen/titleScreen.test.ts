import { html, render } from "lit-html";
import { afterEach, describe, expect, it, vi } from "vitest";
import { titleScreenTemplate, type TitleScreenView } from "./titleScreen";
import { SKYLINE_BUILDINGS, SKYLINE_WINDOWS } from "./titleSkyline";

function draw(v: TitleScreenView) {
  render(html`<div id="splash"></div>`, document.body);
  const root = document.getElementById("splash")!;
  render(titleScreenTemplate(v), root);
  return root;
}

afterEach(() => render(html``, document.body));

describe("the title screen", () => {
  it("draws the skyline, the lettering and the premise", () => {
    const root = draw({ premise: "Build up.", actions: [] });
    expect(root.querySelectorAll(".splash-skyline path")).toHaveLength(SKYLINE_BUILDINGS.length);
    expect(root.querySelectorAll(".splash-skyline rect")).toHaveLength(SKYLINE_WINDOWS.length);
    expect(root.querySelector(".splash-word")!.getAttribute("aria-label")).toBe("Verticopolis");
    expect(root.querySelector(".splash-word text")!.textContent).toBe("VERTICOPOLIS");
    expect(root.querySelector(".splash-premise")!.textContent).toBe("Build up.");
  });

  it("draws the buttons in order with their looks, and each runs its own action", () => {
    const go = vi.fn();
    const help = vi.fn();
    const root = draw({
      actions: [
        { id: "continue", label: "Continue", icon: "play", look: "primary", onPress: go },
        { id: "help", label: "How to Play", look: "ghost", onPress: help },
      ],
    });
    const buttons = [...root.querySelectorAll<HTMLButtonElement>(".splash-actions button")];
    expect(buttons.map((b) => [b.dataset.splash, b.className, b.textContent])).toEqual([
      ["continue", "splash-btn primary", "Continue"],
      ["help", "splash-btn ghost", "How to Play"],
    ]);
    expect(buttons[0]!.querySelector("svg")).not.toBeNull();
    buttons[1]!.click();
    expect(help).toHaveBeenCalledOnce();
    expect(go).not.toHaveBeenCalled();
  });

  it("leaves out each corner it is not given", () => {
    const root = draw({ actions: [] });
    for (const sel of [
      ".splash-premise",
      ".splash-attrib",
      ".splash-version",
      ".splash-founder",
      ".splash-mute",
      ".splash-tools",
      ".splash-update",
      ".splash-install",
      ".splash-version a",
      ".splash-sponsor",
      ".splash-news",
      ".splash-credit",
    ])
      expect(root.querySelector(sel), sel).toBeNull();
  });

  it("draws the news line between the buttons and the small print, its link running only its own action", () => {
    const open = vi.fn();
    const go = vi.fn();
    const root = draw({
      actions: [{ id: "new", label: "New Tower", onPress: go }],
      news: { before: "New from us: ", link: "Another Game", after: ", a sample line.", onOpen: open },
      attribution: "Small print.",
    });
    const news = root.querySelector<HTMLElement>(".splash-news")!;
    expect(news.textContent).toBe("New from us: Another Game, a sample line.");
    expect(news.previousElementSibling!.className).toBe("splash-actions");
    expect(news.nextElementSibling!.className).toBe("splash-attrib");
    const link = news.querySelector<HTMLButtonElement>("button")!;
    expect([link.type, link.className, link.dataset.splash, link.textContent]).toEqual([
      "button",
      "splash-news-link",
      "news",
      "Another Game",
    ]);
    link.click();
    expect(open).toHaveBeenCalledOnce();
    expect(go).not.toHaveBeenCalled();
  });

  it("ends the small print with a one-word Privacy link, opening only the Privacy window", () => {
    const privacy = vi.fn();
    const go = vi.fn();
    const root = draw({
      actions: [{ id: "new", label: "New Tower", onPress: go }],
      attribution: "Small print.",
      onPrivacy: privacy,
    });
    const print = root.querySelector<HTMLElement>(".splash-attrib")!;
    // On the small print's last line, after a space, so it adds no line where that line has room.
    expect(print.textContent).toBe("Small print. Privacy");
    expect(print.querySelector("br")).toBeNull();
    const link = print.querySelector<HTMLButtonElement>('button[data-act="privacy"]')!;
    expect([link.type, link.textContent]).toEqual(["button", "Privacy"]);
    link.click();
    expect(privacy).toHaveBeenCalledOnce();
    expect(go).not.toHaveBeenCalled();
  });

  it("leaves the Privacy link out when the site gives no way to open the window", () => {
    const root = draw({ actions: [], attribution: "Small print." });
    expect(root.querySelector('.splash-attrib [data-act="privacy"]')).toBeNull();
    expect(root.querySelector(".splash-attrib")!.textContent).toBe("Small print.");
  });

  it("draws the corners it is given, the mute as a toggle with a steady name", () => {
    const toggle = vi.fn();
    const install = vi.fn();
    const open = vi.fn();
    const root = draw({
      actions: [],
      attribution: "Original code and art.",
      version: "v1.2.3",
      badge: "★ Ground floor",
      mute: { muted: true, label: "Mute sound", onToggle: toggle },
      install: { label: "Install", name: "Install the game", title: "Play offline.", onPress: install },
      sponsor: { href: "https://example.test/sponsor", label: "Sponsor", title: "Tip jar.", onOpen: open },
    });
    expect(root.querySelector(".splash-attrib")!.textContent).toBe("Original code and art.");
    expect(root.querySelector(".splash-version")!.textContent).toBe("v1.2.3");
    expect(root.querySelector(".splash-founder")!.textContent).toBe("★ Ground floor");
    const mute = root.querySelector<HTMLButtonElement>(".splash-mute")!;
    expect([mute.getAttribute("aria-pressed"), mute.getAttribute("aria-label")]).toEqual(["true", "Mute sound"]);
    expect(mute.querySelector("svg")!.dataset.icon).toBe("mute");
    mute.click();
    expect(toggle).toHaveBeenCalledOnce();
    const inst = root.querySelector<HTMLButtonElement>(".splash-install")!;
    expect([inst.getAttribute("aria-label"), inst.title, inst.textContent]).toEqual([
      "Install the game",
      "Play offline.",
      "Install",
    ]);
    inst.click();
    expect(install).toHaveBeenCalledOnce();
    const link = root.querySelector<HTMLAnchorElement>(".splash-sponsor")!;
    expect([link.href, link.target, link.rel]).toEqual([
      "https://example.test/sponsor",
      "_blank",
      "noopener noreferrer",
    ]);
    link.addEventListener("click", (e) => e.preventDefault());
    link.click();
    expect(open).toHaveBeenCalledOnce();
  });

  it("draws the Update button first in the top row, beside Install, and runs only its own action", () => {
    const update = vi.fn();
    const install = vi.fn();
    const root = draw({
      actions: [],
      mute: { muted: false, label: "Mute sound", onToggle: vi.fn() },
      update: { label: "Update", name: "Update the game", title: "A newer version is ready.", onPress: update },
      install: { label: "Install", name: "Install the game", title: "Play offline.", onPress: install },
    });
    const row = root.querySelector<HTMLElement>(".splash-tools")!;
    expect([...row.children].map((b) => (b as HTMLElement).dataset.splash)).toEqual(["update", "install"]);
    const btn = root.querySelector<HTMLButtonElement>(".splash-update")!;
    expect([btn.getAttribute("aria-label"), btn.title, btn.textContent]).toEqual([
      "Update the game",
      "A newer version is ready.",
      "Update",
    ]);
    expect(btn.querySelector("svg")!.dataset.icon).toBe("update");
    btn.click();
    expect(update).toHaveBeenCalledOnce();
    expect(install).not.toHaveBeenCalled();
    const codes = [...root.querySelectorAll<HTMLElement>("button")].map((el) => el.dataset.splash);
    expect(codes).toEqual(["update", "install", "mute"]);
  });

  it("draws the top row with Update alone when there is nothing to install", () => {
    const root = draw({
      actions: [],
      update: { label: "Update", name: "Update the game", title: "A newer version is ready.", onPress: vi.fn() },
    });
    expect(root.querySelector(".splash-install")).toBeNull();
    expect(root.querySelector(".splash-tools .splash-update")).not.toBeNull();
  });

  it("makes the version line a link to the release notes when it is given one", () => {
    const open = vi.fn((e: MouseEvent) => e.preventDefault());
    const root = draw({
      actions: [],
      version: "v1.2.3",
      versionLink: { href: "https://example.test/notes#1.2.3", title: "What's new.", onOpen: open },
    });
    const link = root.querySelector<HTMLAnchorElement>(".splash-version a")!;
    expect([link.textContent, link.href, link.target, link.rel, link.title, link.dataset.splash]).toEqual([
      "v1.2.3",
      "https://example.test/notes#1.2.3",
      "_blank",
      "noopener noreferrer",
      "What's new.",
      "version",
    ]);
    link.click();
    expect(open).toHaveBeenCalledOnce();
  });

  it("hears a middle-click on the sponsor link, and never a right-click", () => {
    const open = vi.fn();
    const root = draw({ actions: [], sponsor: { href: "#", label: "Sponsor", title: "Tip jar.", onOpen: open } });
    const link = root.querySelector<HTMLAnchorElement>(".splash-sponsor")!;
    link.dispatchEvent(new MouseEvent("auxclick", { button: 2, bubbles: true }));
    expect(open).not.toHaveBeenCalled();
    const middle = new MouseEvent("auxclick", { button: 1, bubbles: true });
    link.dispatchEvent(middle);
    expect(open).toHaveBeenCalledExactlyOnceWith(middle);
  });

  it("draws the byline under the tagline as a link that opens in a new tab and tells its listener", () => {
    const open = vi.fn((e: MouseEvent) => e.preventDefault());
    const root = draw({
      premise: "Build up.",
      actions: [{ id: "new", label: "New Tower", onPress: vi.fn() }],
      credit: { label: "A Sample Studio game", href: "https://example.com/", title: "Who made it.", onOpen: open },
    });
    const line = root.querySelector<HTMLElement>(".splash-credit")!;
    expect(line.parentElement!.className).toBe("splash-brand");
    expect(line.previousElementSibling!.classList.contains("splash-tag")).toBe(true);
    expect(line.nextElementSibling!.className).toBe("splash-premise");
    const link = line.querySelector<HTMLAnchorElement>("a")!;
    expect([link.textContent, link.href, link.target, link.rel, link.title, link.dataset.splash]).toEqual([
      "A Sample Studio game",
      "https://example.com/",
      "_blank",
      "noopener noreferrer",
      "Who made it.",
      "credit",
    ]);
    link.click();
    expect(open).toHaveBeenCalledOnce();
  });

  it("comes before the buttons in the Tab order", () => {
    const root = draw({
      actions: [{ id: "new", label: "New Tower", onPress: vi.fn() }],
      credit: { label: "A Sample Studio game", href: "https://example.com/" },
    });
    const codes = [...root.querySelectorAll<HTMLElement>("button, a[href]")].map((el) => el.dataset.splash);
    expect(codes).toEqual(["credit", "new"]);
    expect(root.querySelector(".splash-credit a")!.hasAttribute("title")).toBe(false);
  });
});
