import { describe, expect, it } from "vitest";
import { html } from "lit-html";
import { renderToFragment } from "./testing/litTestUtils";
import { groupDigits } from "./format";
import { recyclingLines, retailDisplayLines, serviceSections, type ServiceFacts } from "./serviceLines";

const base: ServiceFacts = {
  hotel: { rating: "notApplicable", condition: "other", infestDays: null, recovery: null },
  parking: { status: "notApplicable", shortage: null, have: null, total: null, offices: null, suites: null },
  retail: {
    active: false,
    today: null,
    barWidth: null,
    tier: "notApplicable",
    localDemandPct: null,
    advice: "none",
    profitYest: null,
    rainy: null,
  },
  commercial: { lobbyFar: null },
  housekeeping: {
    status: "notApplicable",
    crews: null,
    maids: null,
    rooms: null,
    maidsPerUnit: null,
    roomsPerMaid: null,
    cleaned: null,
    leftover: null,
    infested: null,
    outOfReach: null,
    hasInfested: null,
    hasOutOfReach: null,
    recovery: null,
  },
};
function printed(
  parts: {
    hotel?: Partial<ServiceFacts["hotel"]>;
    parking?: Partial<ServiceFacts["parking"]>;
    housekeeping?: Partial<ServiceFacts["housekeeping"]>;
    retail?: Partial<ServiceFacts["retail"]>;
    commercial?: Partial<ServiceFacts["commercial"]>;
  } = {},
  advises = true,
): string {
  const facts: ServiceFacts = {
    hotel: { ...base.hotel, ...parts.hotel },
    parking: { ...base.parking, ...parts.parking },
    housekeeping: { ...base.housekeeping, ...parts.housekeeping },
    retail: { ...base.retail, ...parts.retail },
    commercial: { ...base.commercial, ...parts.commercial },
  };
  const { lines, trailing } = serviceSections(facts, advises);
  return renderToFragment(html`${[...lines, ...trailing]}`).textContent ?? "";
}

describe("the service lines", () => {
  it("words the far-from-lobby shopper warning only when the simulation says it applies", () => {
    expect(printed({ commercial: { lobbyFar: true } })).toContain("Shoppers: too far from a lobby. Traffic is halved.");
    expect(printed({ commercial: { lobbyFar: true } })).toContain("or a working Metro platform.");
    expect(printed({ commercial: { lobbyFar: false } })).not.toContain("Shoppers:");
    expect(printed()).not.toContain("Shoppers:");
  });

  it("renders hotel eligibility, dirty deadlines and recovery without recalculating game policy", () => {
    expect(printed({ hotel: { rating: "counts", condition: "dirty", infestDays: 3 } })).toContain(
      "Left dirty for 3 days",
    );
    const classic = printed({ hotel: { rating: "excluded", condition: "infested", recovery: false } }, true);
    expect(classic).toContain("Counts toward stars: no");
    expect(classic).toContain("Bulldoze it and rebuild");
    expect(classic).not.toContain("Call an exterminator");
    expect(printed({ hotel: { rating: "counts", condition: "infested", recovery: true } })).toContain(
      "Call an exterminator",
    );
  });

  it("uses per-space parking connectivity even when other spaces work", () => {
    const shared = { have: 4, total: 6, offices: 5, suites: 1 };
    expect(printed({ parking: { ...shared, status: "disconnected" } })).toContain("Ramp access: none");
    expect(printed({ parking: { ...shared, status: "disconnected" } })).not.toContain("Parking demand:");
    expect(printed({ parking: { ...shared, status: "connected", shortage: true } })).toContain(
      "Ramp access: connected",
    );
    expect(printed({ parking: { ...shared, status: "ramp", shortage: true } })).toContain(
      "Parking demand: 6 needed / 4 available",
    );
  });

  it("presents parking demand before usable capacity and preserves the supplied shortage flag", () => {
    const facts = { status: "connected" as const, have: 185, total: 178, offices: 49, suites: 129 };
    const enough = printed({ parking: { ...facts, shortage: false } });
    expect(enough).toContain("Parking demand: 178 needed / 185 available (49 for offices, 129 for suites).");
    expect(enough).not.toContain("185 needed / 178 available");
    const insufficient = printed({ parking: { ...facts, have: 170, shortage: true } });
    expect(insufficient).toContain("Parking demand: 178 needed / 170 available");
  });

  it("does not compute new thresholds from contradictory figures", () => {
    const parking = printed({
      parking: { status: "connected", shortage: false, have: 1, total: 9, offices: 9, suites: 0 },
    });
    expect(parking).toContain("Parking demand: 9 needed / 1 available");
    const adequate = printed({
      housekeeping: {
        status: "adequate",
        crews: 2,
        maids: 12,
        rooms: 1000,
        maidsPerUnit: 6,
        roomsPerMaid: 19,
        cleaned: 10,
        leftover: 100,
      },
    });
    expect(adequate).not.toContain("Falling behind");
    expect(adequate).not.toContain("Likely under capacity");
  });

  it("renders the simulation's housekeeping shortage, recovery and reachability facts", () => {
    const h: ServiceFacts["housekeeping"] = {
      status: "observedShortfall",
      crews: 2,
      maids: 12,
      rooms: 280,
      maidsPerUnit: 6,
      roomsPerMaid: 19,
      cleaned: 18,
      leftover: 3,
      infested: 1,
      outOfReach: 2,
      hasInfested: true,
      hasOutOfReach: true,
      recovery: true,
    };
    const observed = printed({ housekeeping: h });
    expect(observed).toContain("Fields 6 maids, each cleaning up to ~19 rooms");
    expect(observed).toContain("Falling behind: 3 room(s) went unserved yesterday (18 cleaned)");
    expect(observed).toContain("1 room(s) are infested");
    expect(observed).toContain("2 room(s) are out of staff reach");
    expect(printed({ housekeeping: { ...h, status: "nominalShortfall" } })).toContain("Likely under capacity");
    expect(printed({ housekeeping: { ...h, status: "nominalShortfall" } })).not.toContain("Falling behind");
    expect(
      printed({ housekeeping: { ...h, status: "adequate", hasInfested: false, hasOutOfReach: false } }),
    ).not.toContain("out of staff reach");
  });

  it("renders already-decided retail grades and demand advice without new policy", () => {
    const low = printed({
      retail: {
        active: true,
        today: 17,
        barWidth: 17,
        tier: "low",
        localDemandPct: 30,
        advice: "overBuilt",
        profitYest: 500,
        rainy: true,
      },
    });
    expect(low).toContain("Today's patronage: 17 customers");
    expect(low).toContain("Local demand: 30% of capacity.");
    expect(low).toContain("Very few customers.");
    expect(low).toContain("hold off on new venues");
    expect(low).toContain("Yesterday's profit: $500.");
    expect(low).toContain("Rain might cause fewer customers.");
    const newVenue = printed({ retail: { active: true, today: 0, barWidth: 0, tier: "noData" } });
    expect(newVenue).toContain("Just opened, no data yet.");
    expect(newVenue).not.toContain("Local demand:");
    const plenty = printed({
      retail: {
        active: true,
        today: 95,
        barWidth: 95,
        tier: "booming",
        localDemandPct: 100,
        advice: "underServed",
      },
    });
    expect(plenty).toContain("Business is booming.");
    expect(plenty).toContain("another venue would still sell");
    expect(printed({ retail: { active: false, tier: "low" } })).not.toContain("Very few customers.");
  });

  it("words the tower's retail advice so it agrees with this venue's verdict", () => {
    const venue = (tier: ServiceFacts["retail"]["tier"], advice: ServiceFacts["retail"]["advice"]) =>
      printed({ retail: { active: true, today: 10, barWidth: 10, tier, localDemandPct: 60, advice } });
    const slowInBusyTower = venue("low", "underServed");
    expect(slowInBusyTower).toContain("Very few customers.");
    expect(slowInBusyTower).toContain("few of them reach this venue");
    expect(slowInBusyTower).not.toContain("another venue would still sell");
    expect(venue("average", "underServed")).toContain("another venue would still sell");
    const busyInQuietTower = venue("booming", "overBuilt");
    expect(busyInQuietTower).toContain("Business is booming.");
    expect(busyInQuietTower).toContain("this venue still draws well");
    expect(busyInQuietTower).not.toContain("to lift every venue");
    expect(venue("average", "overBuilt")).toContain("to lift every venue");
    expect(venue("low", "none")).not.toContain("The tower");
  });

  it("returns no warning for unrelated units or missing service data", () => {
    expect(printed()).toBe("");
  });

  it("names each service problem without its fix in Classic", () => {
    const housekeeping = {
      status: "observedShortfall" as const,
      crews: 1,
      maids: 6,
      rooms: 40,
      maidsPerUnit: 6,
      roomsPerMaid: 2,
      cleaned: 12,
      leftover: 4,
      infested: 2,
      outOfReach: 3,
      hasInfested: true,
      hasOutOfReach: true,
      recovery: false,
    };
    const facts = {
      housekeeping,
      parking: { status: "disconnected" },
      commercial: { lobbyFar: true },
      hotel: { condition: "infested", recovery: false },
    } as const;
    const classic = printed(facts, false);
    const modern = printed(facts, true);
    for (const fix of [
      "Add another Housekeeping unit",
      "Bulldoze and rebuild to clear them.",
      "Extend a service elevator",
      "Chain it to a Parking Ramp.",
      "Keep it within 2 floors",
      "Bulldoze it and rebuild.",
    ]) {
      expect(classic, fix).not.toContain(fix);
      expect(modern, fix).toContain(fix);
    }
    for (const cause of [
      "Falling behind: 4 room(s) went unserved yesterday (12 cleaned).",
      "2 room(s) are infested; cleaning can't recover them.",
      "3 room(s) are out of staff reach and can never be cleaned.",
      "Ramp access: none. This space is dead (no relief).",
      "Shoppers: too far from a lobby. Traffic is halved.",
      "Cockroach infested: neglected too long. It can't be cleaned.",
    ]) {
      expect(classic, cause).toContain(cause);
    }
  });
});

/**
 * The commercial venue's patronage block on the inspector card. The simulation
 * decides the verdict, the bar width, the local demand and the advice (the
 * bands are the simulation's own); the card only
 * words those facts, and these cases hold the wording: each phrase once, one
 * progress bar, the verdict's color, the plural and the optional lines.
 */

type RetailFacts = ServiceFacts["retail"];

/** A low-tier shop with every optional line present. */
const FULL: RetailFacts = {
  active: true,
  today: 38,
  barWidth: 38,
  tier: "low",
  localDemandPct: 30,
  advice: "overBuilt",
  profitYest: 500,
  rainy: true,
};

const render = (facts: RetailFacts): DocumentFragment => renderToFragment(html`${retailDisplayLines(facts)}`);
const VERDICTS = /^(Business is booming\.|Business is average\.|Very few customers\.|Just opened, no data yet\.)$/;
const verdictOf = (frag: DocumentFragment) =>
  [...frag.querySelectorAll("div")].find((d) => VERDICTS.test(d.textContent ?? ""));

describe("retailDisplayLines (commercial-venue inspector card)", () => {
  it("writes each line once, with one progress bar", () => {
    const frag = render(FULL);
    expect(frag.querySelectorAll(".evalbar")).toHaveLength(1);
    for (const phrase of [
      "Today's patronage:",
      "Local demand:",
      "Very few customers.",
      "Yesterday's profit:",
      "Rain might cause fewer customers.",
      "hold off on new venues",
    ]) {
      expect(frag.textContent!.split(phrase), phrase).toHaveLength(2);
    }
  });

  it("writes no block for a venue the simulation marks inactive", () => {
    expect(retailDisplayLines({ ...FULL, active: false })).toEqual([]);
  });

  it("reads 'just opened' with no local demand or profit until the first full day", () => {
    const frag = render({ ...FULL, tier: "noData", localDemandPct: null, advice: "none", profitYest: null });
    expect(verdictOf(frag)?.textContent).toBe("Just opened, no data yet.");
    expect(verdictOf(frag)?.getAttribute("style")).toBeNull();
    expect(frag.textContent).not.toContain("Local demand:");
    expect(frag.textContent).not.toContain("Yesterday's profit:");
  });

  it("colors the low verdict bad and the booming one good, and leaves average plain", () => {
    expect(verdictOf(render({ ...FULL, tier: "low" }))?.getAttribute("style")).toContain("var(--bad)");
    expect(verdictOf(render({ ...FULL, tier: "booming" }))?.getAttribute("style")).toContain("var(--good)");
    const average = render({ ...FULL, tier: "average" });
    expect(verdictOf(average)?.textContent).toBe("Business is average.");
    expect(average.querySelector('[style*="var(--bad)"], [style*="var(--good)"]')).toBeNull();
  });

  it("adds the rain line only when it is raining, and groups yesterday's profit", () => {
    const profit = `Yesterday's profit: $${groupDigits(3210)}.`;
    const dry = render({ ...FULL, profitYest: 3210, rainy: false });
    expect(dry.textContent).toContain(profit);
    expect(dry.textContent).not.toContain("Rain might cause fewer customers.");
    expect(render({ ...FULL, profitYest: 3210, rainy: true }).textContent).toContain(
      "Rain might cause fewer customers.",
    );
  });

  it("pluralizes the customer count", () => {
    expect(render({ ...FULL, today: 1 }).textContent).toMatch(/Today's patronage: 1 customer(?!s)/);
    expect(render({ ...FULL, today: 0 }).textContent).toContain("Today's patronage: 0 customers");
  });

  it("fills the progress bar to the simulation's width", () => {
    const bar = render({ ...FULL, barWidth: 50 }).querySelector<HTMLElement>(".evalbar > span");
    expect(bar?.getAttribute("style")).toBe("width:50%");
  });

  it("states the local demand as given, and the advice only when the simulation gives one", () => {
    expect(render({ ...FULL, localDemandPct: 100, advice: "none" }).textContent).toContain(
      "Local demand: 100% of capacity.",
    );
    const quiet = render({ ...FULL, localDemandPct: 0, advice: "none" });
    expect(quiet.textContent).toContain("Local demand: 0% of capacity.");
    expect(quiet.textContent).not.toContain("hold off on new venues");
    expect(quiet.textContent).not.toContain("another venue would still sell");
    expect(render({ ...FULL, tier: "average", advice: "underServed" }).textContent).toContain(
      "another venue would still sell",
    );
    const lowUnderServed = render({ ...FULL, advice: "underServed" }).textContent;
    expect(lowUnderServed).toContain("few of them reach this venue");
    expect(lowUnderServed).not.toContain("another venue would still sell");
  });
});

/** A recycling center's facts: population, capacity, fill, demand met. */
const card = (population: number, capacity: number, fill: number, demandMet: boolean) => ({
  population,
  capacity,
  fill,
  demandMet,
});
const text = (lines: ReturnType<typeof recyclingLines>): string =>
  lines.map((l) => l.strings.join("|") + l.values.join("|")).join("\n");

describe("the recycling card lines", () => {
  it("say demand is met at or under capacity", () => {
    const out = text(recyclingLines(card(2500, 2500, 0.42, true), true));
    expect(out).toContain("Fill: |%. Truck collects each morning.</div>42");
    expect(out).toContain("demand met");
    expect(out).not.toContain("color:var(--bad)");
  });

  it("flag a tower over capacity and say what to build", () => {
    const out = text(recyclingLines(card(2501, 2500, 1, false), true));
    expect(out).toContain("Over capacity");
    expect(out).toContain("4★ requires demand met");
    expect(out).toContain("100");
  });

  it("say what to build only where the mode advises fixes", () => {
    expect(text(recyclingLines(card(2501, 2500, 1, false), true))).toContain("Build another center");
    const classic = text(recyclingLines(card(2501, 2500, 1, false), false));
    expect(classic).not.toContain("Build another center");
    expect(classic).toContain("Tenant ratings fall while trash piles up, and 4★ requires demand met.");
  });

  it("follow the simulation's verdict even when the numbers disagree with it", () => {
    expect(text(recyclingLines(card(9000, 2500, 1, true), true))).toContain("demand met");
    expect(text(recyclingLines(card(100, 2500, 0.1, false), true))).toContain("Over capacity");
  });

  it("round the fill to the nearest percent", () => {
    expect(text(recyclingLines(card(2500, 2500, 0.426, true), true))).toContain("</div>43");
    expect(text(recyclingLines(card(2500, 2500, 0.424, true), true))).toContain("</div>42");
  });
});
