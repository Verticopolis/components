import { afterEach, describe, expect, it, vi } from "vitest";
import { html, render } from "lit-html";
import {
  scenarioBestText,
  scenarioDetailsTemplate,
  scenarioGoalsTemplate,
  scenarioLaunchTemplate,
  scenarioRowsTemplate,
  scenarioMedalTemplate,
  scenarioMedalsTemplate,
  type ScenarioEntry,
} from "./scenarioList";

const marks = (reached: number, texts: readonly string[]) => texts.map((text, i) => ({ text, earned: reached > i }));

const OPEN: ScenarioEntry = {
  id: "first",
  title: "First Light",
  facts: [
    { label: "Rules", value: "Classic" },
    { label: "Length", value: "6 days" },
  ],
  brief: "One elevator and a full tower.",
  best: 2,
  locked: null,
  goals: [
    { label: "Load, busiest hour", marks: marks(2, ["At most 50%", "At most 25%", "At most 18%"]) },
    { label: "Funds", marks: marks(3, ["At least $1M", "At least $1.5M", "At least $2M"]) },
  ],
};
const FRESH: ScenarioEntry = { ...OPEN, id: "second", title: "Second Wind", best: 0, goals: [] };
const SHUT: ScenarioEntry = { ...OPEN, id: "third", title: "Third Floor", best: 0, locked: "Win Second Wind first." };

const holder = () => {
  const el = document.createElement("div");
  document.body.append(el);
  return el;
};
const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, " ").trim() ?? null;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("the best result in words", () => {
  it("names the best mark, says when none is won yet, and says Locked first", () => {
    expect(scenarioBestText(OPEN)).toBe("Best result: Silver");
    expect(scenarioBestText(FRESH)).toBe("Not finished yet");
    expect(scenarioBestText({ best: 3, locked: "Not yet." })).toBe("Locked");
  });
});

describe("the medals", () => {
  it("wins one medal per mark reached, each in its own metal, with the best mark's name beside them", () => {
    const el = holder();
    render(scenarioMedalsTemplate(OPEN), el);
    expect(el.querySelectorAll(".scn-medal")).toHaveLength(3);
    expect([...el.querySelectorAll(".scn-medal.won")].map((m) => m.getAttribute("class"))).toEqual([
      "scn-medal won bronze",
      "scn-medal won silver",
    ]);
    expect(text(el.querySelector(".scn-medal-word"))).toBe("Silver");
    expect(el.querySelector(".scn-medals")?.getAttribute("aria-label")).toBe("Best result: Silver");
  });

  it("names the third mark Gold", () => {
    const el = holder();
    render(scenarioMedalsTemplate({ best: 3, locked: null }), el);
    expect(el.querySelectorAll(".scn-medal.won")).toHaveLength(3);
    expect(el.querySelector(".scn-medal.won.gold")).not.toBeNull();
    expect(text(el.querySelector(".scn-medal-word"))).toBe("Gold");
  });

  it("draws one won medal on its own in its mark's metal", () => {
    const el = holder();
    render(scenarioMedalTemplate(2, 12), el);
    expect(el.querySelector(".scn-medal")?.getAttribute("class")).toBe("scn-medal won silver");
    expect(el.querySelector("svg")?.getAttribute("width")).toBe("12");
  });

  it("wins none before a win and says so", () => {
    const el = holder();
    render(scenarioMedalsTemplate(FRESH), el);
    expect(el.querySelectorAll(".scn-medal.won")).toHaveLength(0);
    expect(text(el.querySelector(".scn-medal-word"))).toBe("Not won yet");
  });
});

describe("the goals table", () => {
  it("lists each goal with its three marks and ticks the ones reached", () => {
    const el = holder();
    render(scenarioGoalsTemplate(OPEN.goals), el);
    expect([...el.querySelectorAll("thead th")].map(text)).toEqual(["Goal", "Bronze", "Silver", "Gold"]);
    expect([...el.querySelectorAll("thead .scn-medal.won")].map((m) => m.classList[2])).toEqual([
      "bronze",
      "silver",
      "gold",
    ]);
    const rows = [...el.querySelectorAll("tbody tr")];
    expect(rows.map((r) => text(r.querySelector("th")))).toEqual(["Load, busiest hour", "Funds"]);
    expect([...rows[0]!.querySelectorAll("td")].map((td) => td.classList.contains("earned"))).toEqual([
      true,
      true,
      false,
    ]);
    expect(rows[1]!.querySelectorAll("td.earned")).toHaveLength(3);
    expect(text(rows[0]!.querySelector("td"))).toBe("✓At most 50% (reached)");
  });
});

describe("a goal with fewer marks", () => {
  it("leaves the later cells empty so the columns stay in line", () => {
    const el = holder();
    render(scenarioGoalsTemplate([{ label: "Funds", marks: marks(1, ["At least $1M"]) }]), el);
    const cells = [...el.querySelectorAll("tbody td")];
    expect(cells).toHaveLength(3);
    expect(cells.map(text)).toEqual(["✓At least $1M (reached)", "", ""]);
  });
});

describe("a needed goal", () => {
  it("spans its one mark across the three columns and says it is needed for every medal", () => {
    const el = holder();
    render(scenarioGoalsTemplate([{ label: "Rating", marks: marks(1, ["4 stars"]), needed: true }]), el);
    const cells = [...el.querySelectorAll("tbody td")];
    expect(cells).toHaveLength(1);
    expect(cells[0]!.getAttribute("colspan")).toBe("3");
    expect(cells[0]!.classList.contains("earned")).toBe(true);
    expect(text(cells[0]!)).toBe("✓4 stars (reached) Needed for every medal");
  });

  it("is not ticked before the best run met it", () => {
    const el = holder();
    render(scenarioGoalsTemplate([{ label: "Rating", marks: marks(0, ["4 stars"]), needed: true }]), el);
    expect(el.querySelector("tbody td")?.classList.contains("earned")).toBe(false);
    expect(text(el.querySelector("tbody td"))).toBe("4 stars Needed for every medal");
  });
});

describe("the details", () => {
  it("shows the facts, the result, the situation and the goals of an open scenario", () => {
    const el = holder();
    render(scenarioDetailsTemplate(OPEN), el);
    expect(text(el.querySelector(".scn-h"))).toBe("First Light");
    expect([...el.querySelectorAll("dt")].map(text)).toEqual(["Rules", "Length", "Result"]);
    expect([...el.querySelectorAll("legend")].map(text)).toEqual(["Situation", "Goals"]);
    expect(el.querySelector(".scn-lock")).toBeNull();
  });

  it("shows why a locked scenario is shut, and neither its situation nor its goals", () => {
    const el = holder();
    render(scenarioDetailsTemplate(SHUT), el);
    expect(text(el.querySelector(".scn-lock"))).toBe("Win Second Wind first.");
    expect(el.querySelector("legend")).toBeNull();
    expect(el.querySelector(".scn-medals")).toBeNull();
  });
});

describe("the rows", () => {
  it("numbers the rows and plays an open one from its button", () => {
    const play = vi.fn();
    const el = holder();
    render(scenarioRowsTemplate([OPEN, FRESH, SHUT], { play }), el);
    expect([...el.querySelectorAll(".scn-num")].map(text)).toEqual(["1", "2", "3"]);
    expect(text(el.querySelector(".scn-meta"))).toBe("Classic · 6 days");
    el.querySelector<HTMLButtonElement>('button[aria-label="Play Second Wind"]')!.click();
    expect(play).toHaveBeenCalledWith("second");
  });

  it("gives a locked row its reason and no Play button", () => {
    const el = holder();
    render(scenarioRowsTemplate([SHUT], { play: vi.fn() }), el);
    expect(el.querySelector(".scn-row")?.classList.contains("locked")).toBe(true);
    expect(text(el.querySelector(".scn-brief"))).toBe("Win Second Wind first.");
    expect(el.querySelector("button")).toBeNull();
    expect(text(el.querySelector(".scn-locked"))).toBe("Locked");
  });
});

describe("the launch window", () => {
  it("draws the title, the heading, the rows and the caller's foot", () => {
    const el = holder();
    render(
      scenarioLaunchTemplate(
        {
          title: "Sample Game",
          icon: "brand",
          heading: "Choose a scenario",
          entries: [OPEN],
          foot: html`<button type="button" class="btn">Sandbox</button>`,
        },
        { play: vi.fn() },
      ),
      el,
    );
    expect(text(el.querySelector(".win-title"))).toBe("Sample Game");
    expect(el.querySelector('.win-title svg[data-icon="brand"]')).not.toBeNull();
    expect(el.querySelector("section")?.getAttribute("aria-labelledby")).toBe("scn-launch-title");
    expect(text(el.querySelector(".scn-launch-h"))).toBe("Choose a scenario");
    expect(el.querySelectorAll(".scn-row")).toHaveLength(1);
    expect(text(el.querySelector(".scn-foot"))).toBe("Sandbox");
  });

  it("leaves the foot out when none is given", () => {
    const el = holder();
    render(scenarioLaunchTemplate({ title: "T", heading: "H", entries: [] }, { play: vi.fn() }), el);
    expect(el.querySelector(".scn-foot")).toBeNull();
    expect(el.querySelector(".win-title svg")).toBeNull();
  });
});
