import { html, type TemplateResult } from "lit-html";
import { describe, expect, it, vi } from "vitest";
import { catalogFor } from "../tests/catalogFixture";
import { renderToFragment } from "./testing/litTestUtils";
import {
  gripeTopic,
  joinProblemParts,
  problemParts,
  type GripeFacts,
  type ProblemLineOptions,
  type ProblemTopic,
  type RoomProblemFacts,
} from "./problemLines";
import type { ServiceSections } from "./serviceLines";

/**
 * The room card's problem lines from typed facts: which lines show, in what
 * order, with which words and which Help links. The words of each line are
 * held line by line in `problemCopy.test.ts`.
 */

const modern = catalogFor("modern");

/** A room with no problems, then `changes`. */
function room(changes: Partial<RoomProblemFacts> = {}): RoomProblemFacts {
  return {
    access: null,
    noRate: null,
    farWalk: false,
    lobby: null,
    gripe: null,
    wontLease: null,
    notice: null,
    amenity: null,
    ...changes,
  };
}

/** A gripe for `cause` with nothing else set, then `changes`. */
function gripe(cause: string, changes: Partial<GripeFacts> = {}): GripeFacts {
  return {
    cause,
    binding: null,
    elevatorHere: false,
    adjacent: false,
    club: false,
    coverage: null,
    floorReachable: false,
    roomyShaft: null,
    ...changes,
  };
}

const MODERN: ProblemLineOptions = { advises: true, quotesDistance: true, catalog: modern };

/** The lines' text, one per line, with each interpolated value in place. */
function text(lines: readonly TemplateResult[]): string {
  return lines.map((line) => (renderToFragment(line).textContent ?? "").trim()).join("\n");
}

function render(facts: RoomProblemFacts, service: ServiceSections | null = null, opts = MODERN): string {
  return text(problemParts(facts, service, opts).lines);
}

/** Each mark appears, in this order. */
function inOrder(rendered: string, marks: readonly string[]): void {
  const order = marks.map((mark) => rendered.indexOf(mark));
  expect(
    order.every((at) => at >= 0),
    rendered,
  ).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));
}

const SERVICE: ServiceSections = { lines: [html`<div>SERVICE</div>`], trailing: [html`<div>RETAIL</div>`] };

describe("problemParts", () => {
  it("names the near-nightclub cause for a noisy condo", () => {
    const rendered = render(room({ access: "reachable", gripe: gripe("noise", { adjacent: true, club: true }) }));
    expect(rendered).toContain("Access: reachable from the lobby.");
    expect(rendered).toContain("Main gripe: a noisy neighbor and a nearby nightclub.");
    expect(rendered).toContain("put more floors between it and this unit");
  });

  it("says nothing for a satisfied tenant", () => {
    expect(render(room({ access: "reachable" }))).toBe("Access: reachable from the lobby.");
    expect(render(room())).toBe("");
  });

  it("uses the transport class that binds, not generic elevator advice", () => {
    const rendered = render(room({ gripe: gripe("congestion", { binding: "stairs", elevatorHere: true }) }));
    expect(rendered).toContain("Main gripe: crowded stairs.");
    expect(rendered).toContain("other floors they serve");
    expect(rendered).not.toContain("give this floor an elevator stop");
  });

  it("names the elevator with room for cars by its catalog name, or says every one is full", () => {
    const shaft = { kind: "elevatorExpress" as const, bottom: -1, top: 15, cars: 3, maxCars: 8 };
    const jam = gripe("congestion", { binding: "elevator", roomyShaft: shaft });
    expect(render(room({ gripe: jam }))).toContain(
      "Main gripe: crowded elevators. The express elevator on floors B2–15 runs 3 of 8 cars; add cars to it before building a parallel shaft.",
    );
    expect(render(room({ gripe: { ...jam, roomyShaft: null } }))).toContain(
      "Main gripe: crowded elevators. Every elevator stopping here already runs all its cars; add a parallel shaft to this block.",
    );
    // The lease gripe names its own shaft.
    expect(render(room({ wontLease: { carry: 0, gripe: jam } }))).toContain(
      "The express elevator on floors B2–15 runs 3 of 8 cars",
    );
    // A kind the catalog does not list still reads.
    const unlisted = { ...MODERN, catalog: { ...modern, facilities: [] } };
    expect(render(room({ gripe: jam }), null, unlisted)).toContain("The elevator on floors B2–15 runs 3 of 8 cars");
  });

  it("drops the unmet-demand gripe when no shop is reachable from the floor", () => {
    const unreached = gripe("unmetDemand", { coverage: 0, floorReachable: false });
    expect(render(room({ access: "noRoute", gripe: unreached }))).toContain("Access: no route.");
    expect(render(room({ access: "noRoute", gripe: unreached }))).not.toContain("Main gripe:");
    expect(render(room({ gripe: { ...unreached, floorReachable: true } }))).toContain("Reconnect your retail");
  });

  it("names a recycling or parking shortfall with the coverage it is handed", () => {
    expect(render(room({ gripe: gripe("trash", { coverage: 0.625 }) }))).toContain(
      "Main gripe: trash piling up: recycling handles 62% of the tower. Build another Recycling Center.",
    );
    expect(render(room({ gripe: gripe("parking", { coverage: 0 }) }))).toContain(
      "Main gripe: too little parking: the spaces left after hotel suites cover 0% of the office workers.",
    );
    expect(render(room({ gripe: gripe("parking") }))).toContain("cover too little of the office workers");
  });

  it("shows the lobby fix and the No Rate line", () => {
    const rendered = render(
      room({
        noRate: "occupied",
        lobby: { distance: 13, sinking: true, slotFloor: 75, onSlot: false, needsSupport: true, clearFirst: false },
      }),
    );
    expect(rendered).toContain("No Rate: the tenant stays");
    expect(rendered).toContain("Too many floors from any lobby: 13 floors.");
    expect(rendered).toContain("Build floors up to 74");
  });

  it("quotes the lobby distance only where the options say to, and gives Classic no fix", () => {
    const far = room({
      lobby: { distance: 13, sinking: true, slotFloor: null, onSlot: false, needsSupport: false, clearFirst: false },
    });
    expect(render(far)).toContain("Too many floors from any lobby: 13 floors.");
    const unquoted = render(far, null, { ...MODERN, quotesDistance: false });
    expect(unquoted).toContain("Too many floors from any lobby. ");
    expect(unquoted).not.toContain("13 floors");
    expect(render(far, null, { ...MODERN, advises: false })).toBe(
      "Too many floors from any lobby: 13 floors. Satisfaction sinks until tenants give notice.",
    );
  });

  it("tells an empty room that won't lease from a tenant on notice", () => {
    const lease = render(room({ wontLease: { carry: 1200, gripe: gripe("rent") } }));
    expect(lease).toContain("Won't lease: the rent is above the going rate.");
    expect(lease).toContain("$1,200 a month to hold empty");
    const notice = render(room({ notice: { reason: "noise", minutesLeft: 90, satisfaction: 0.01, keepAt: 0.35 } }));
    expect(notice).toContain("Giving notice:");
    expect(notice).toContain("Leaves in under 2 hour(s)");
    expect(notice).toContain("35% to keep them (now 1%)");
  });

  it("never tells the player a relocating household can be kept", () => {
    const rendered = render(room({ notice: { reason: "relocation", minutesLeft: 0, satisfaction: 0.5, keepAt: 0.4 } }));
    expect(rendered).toContain("any moment now");
    expect(rendered).toContain("A life event, so you cannot keep them.");
    expect(rendered).not.toContain("Fix the cause");
  });

  it("puts the service lines after No Rate and a venue's trade last, below any notice", () => {
    const onNotice = render(
      room({
        access: "reachable",
        noRate: "occupied",
        notice: { reason: "rent", minutesLeft: 600, satisfaction: 0.25, keepAt: 0.4 },
      }),
      SERVICE,
    );
    inOrder(onNotice, ["Access:", "No Rate:", "SERVICE", "Giving notice:", "Fix the cause", "RETAIL"]);
    inOrder(render(room({ access: "reachable" }), SERVICE), ["Access:", "SERVICE", "RETAIL"]);
  });

  it("names the amenity helping a room by its catalog name, after the gripes", () => {
    const lines = render(
      room({ access: "reachable", gripe: gripe("noise"), amenity: { kind: "fitnessClub", lift: 0.12 } }),
    );
    expect(lines).toContain(
      "Helped by a nearby fitness club: when noise, a far lobby or too few shops hold this room back, it can still be up to 12% happier.",
    );
    expect(lines.indexOf("Helped by")).toBeGreaterThan(lines.indexOf("Main gripe:"));
    expect(render(room({ amenity: { kind: "fitnessClub", lift: 0 } }))).toBe("");
  });
});

describe("the lobby line's color", () => {
  /** The lobby line's color, or "" for plain. */
  function color(lobby: RoomProblemFacts["lobby"]): string {
    const line = problemParts(room({ lobby }), null, MODERN).lines[0];
    return renderToFragment(line).querySelector("div")?.style.color ?? "";
  }
  const capped = {
    distance: 9,
    sinking: false,
    slotFloor: null,
    onSlot: false,
    needsSupport: false,
    clearFirst: false,
  };

  it("is bad when satisfaction sinks or a sky lobby slot would lift the room, and plain when it is only capped", () => {
    expect(color({ ...capped, sinking: true })).toBe("var(--bad)");
    expect(color({ ...capped, slotFloor: 15 })).toBe("var(--bad)");
    expect(color(capped)).toBe("");
  });
});

describe("joinProblemParts", () => {
  it("puts lines read later between the halves, and hands the kept lines over as they are", () => {
    const kept = problemParts(room({ access: "reachable", gripe: gripe("rent") }), SERVICE, MODERN);
    const block = () => [html`<div>RECYCLING</div>`];
    inOrder(text(joinProblemParts(kept, block)), ["Access:", "SERVICE", "RECYCLING", "Main gripe:", "RETAIL"]);
    inOrder(text(joinProblemParts(kept, block)), ["Access:", "SERVICE", "RECYCLING", "Main gripe:", "RETAIL"]);
    expect(joinProblemParts(kept)).toBe(kept.lines);
    expect(text(kept.lines)).not.toContain("RECYCLING");
  });
});

describe("the problem lines' Help links", () => {
  const help = vi.fn((topic: ProblemTopic) => html` <a class="help-topic" data-help-topic=${topic}>Help</a>`);
  const withHelp: ProblemLineOptions = { ...MODERN, help };

  /** Each line's text with the topic of its Help link, if any. */
  function linked(facts: RoomProblemFacts): Array<{ text: string; topic: string | undefined }> {
    return problemParts(facts, null, withHelp).lines.map((line) => {
      const frag = renderToFragment(line);
      const link = frag.querySelector<HTMLAnchorElement>("a.help-topic");
      return { text: (frag.textContent ?? "").trim(), topic: link?.dataset.helpTopic };
    });
  }

  it("links a gripe to the page its cause names, and a good line to none", () => {
    const lines = linked(room({ access: "reachable", gripe: gripe("parking", { coverage: 0.5 }) }));
    expect(lines.find((l) => l.text.startsWith("Main gripe:"))?.topic).toBe("parking");
    expect(lines.find((l) => l.text.startsWith("Access:"))?.topic).toBeUndefined();
  });

  it("links a jam on the stairs to the stairs page and an elevator jam to the elevators page", () => {
    const jam = (binding: string) => linked(room({ gripe: gripe("congestion", { binding }) }))[0].topic;
    expect(jam("stairs")).toBe("walkwayWaits");
    expect(jam("elevator")).toBe("elevatorWaits");
  });

  it("links Won't lease to its cause, or to finding the trouble when it names none", () => {
    const withCause = linked(room({ wontLease: { carry: 0, gripe: gripe("noise") } }));
    expect(withCause[0]).toMatchObject({ topic: "noise" });
    expect(withCause[0].text).toMatch(/^Won't lease: a noisy neighbor/);
    expect(linked(room({ wontLease: { carry: 0, gripe: null } }))[0]).toMatchObject({ topic: "wontLease" });
  });

  it("links a bad access line, a long walk and a notice, but never a relocation", () => {
    expect(linked(room({ access: "notConnected" }))[0].topic).toBe("access");
    expect(linked(room({ farWalk: true }))[0].topic).toBe("farWalk");
    const notice = (reason: string) =>
      linked(room({ notice: { reason, minutesLeft: 120, satisfaction: 0.1, keepAt: 0.4 } }));
    expect(notice("noise").map((l) => l.topic)).toEqual(["notice", undefined]);
    expect(notice("relocation").map((l) => l.topic)).toEqual([undefined, undefined]);
  });

  it("puts the link after the line's own words, and adds none without a help hook", () => {
    const frag = renderToFragment(problemParts(room({ farWalk: true }), null, withHelp).lines[0]);
    expect(frag.textContent?.trim()).toMatch(/hike\..* Help$/);
    expect(help).toHaveBeenCalledWith("farWalk");
    const bare = renderToFragment(problemParts(room({ farWalk: true }), null, MODERN).lines[0]);
    expect(bare.querySelector("a")).toBeNull();
  });
});

describe("gripeTopic", () => {
  it("names the manual's page for each cause it has one for", () => {
    expect(gripeTopic("rent")).toBe("rent");
    expect(gripeTopic("congestion", "escalator")).toBe("walkwayWaits");
    expect(gripeTopic("congestion", null)).toBe("elevatorWaits");
    expect(gripeTopic("unmetDemand")).toBe("shops");
    expect(gripeTopic("trash")).toBe("recycling");
    expect(gripeTopic("homeParking")).toBe("parking");
    expect(gripeTopic("relocation")).toBeUndefined();
  });
});
