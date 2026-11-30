import { html, nothing, type TemplateResult } from "lit-html";
import { groupDigits } from "./format";

/**
 * The service lines of a room card: a hotel room's rating and condition,
 * housekeeping, parking, a venue's trade and a recycling center's bins. The
 * game's simulation decides every status and number; these only word them.
 */

/** A room's service facts, as the game's simulation reports them. */
export interface ServiceFacts {
  readonly hotel: {
    readonly rating: "notApplicable" | "counts" | "excluded";
    readonly condition: "other" | "dirty" | "infested";
    readonly infestDays: number | null;
    readonly recovery: boolean | null;
  };
  readonly parking: {
    readonly status: "notApplicable" | "ramp" | "connected" | "disconnected";
    readonly shortage: boolean | null;
    readonly have: number | null;
    readonly total: number | null;
    readonly offices: number | null;
    readonly suites: number | null;
  };
  readonly housekeeping: {
    readonly status: "notApplicable" | "adequate" | "nominalShortfall" | "observedShortfall";
    readonly crews: number | null;
    readonly maids: number | null;
    readonly rooms: number | null;
    readonly maidsPerUnit: number | null;
    readonly roomsPerMaid: number | null;
    readonly cleaned: number | null;
    readonly leftover: number | null;
    readonly infested: number | null;
    readonly outOfReach: number | null;
    readonly hasInfested: boolean | null;
    readonly hasOutOfReach: boolean | null;
    readonly recovery: boolean | null;
  };
  readonly retail: {
    readonly active: boolean;
    readonly today: number | null;
    readonly barWidth: number | null;
    readonly tier: "notApplicable" | "noData" | "low" | "average" | "booming";
    readonly localDemandPct: number | null;
    readonly advice: "none" | "underServed" | "overBuilt";
    readonly profitYest: number | null;
    readonly rainy: boolean | null;
  };
  readonly commercial: {
    /** More than two floors from a (sky) lobby, which halves a venue's trade;
     *  null for a unit the penalty never applies to (a sky bar, or a venue that
     *  earns no traffic income in this mode). */
    readonly lobbyFar: boolean | null;
  };
}

type Lines = TemplateResult[];
const bad = "var(--bad)";
const good = "var(--good)";

/** A fix that follows a problem's cause, as " text", where the mode advises
 *  fixes (the catalog's `rules.advisesFixes`); Classic names the cause
 *  only, as the 1994 game's inspector did. */
const fixOf = (advises: boolean, text: string): string => (advises ? ` ${text}` : "");

export function hotelRatingLines(rating: string | undefined): Lines {
  if (rating === "counts") return [html`<div style="color:${good}">Counts toward stars: yes.</div>`];
  if (rating === "excluded")
    return [
      html`<div style="color:${bad}">Counts toward stars: no. Hotel guests stop counting at 4★ (they still earn income).</div>`,
    ];
  return [];
}

export function hotelConditionLines(
  condition: string | undefined,
  days: number,
  exterminator: boolean,
  advises: boolean,
): Lines {
  if (condition === "dirty")
    return [
      html`<div style="color:${bad}">Dirty: the guest checked out, so it can't be re-let until a maid cleans it. Left dirty for ${days} days, it turns infested: cockroaches housekeeping can no longer clear. Staff reach rooms by service elevator or stairs.</div>`,
    ];
  if (condition === "infested")
    return [
      exterminator && advises
        ? html`<div style="color:${bad}">Cockroach infested: neglected too long, so housekeeping can no longer clean it. Call an exterminator (clears every room infested at the time you book) or bulldoze this one and rebuild.</div>`
        : html`<div style="color:${bad}">Cockroach infested: neglected too long. It can't be cleaned.${fixOf(advises, "Bulldoze it and rebuild.")}</div>`,
    ];
  return [];
}

export interface HousekeepingDisplay {
  status: string | undefined;
  crews: number;
  maids: number;
  rooms: number;
  maidsPerUnit: number;
  roomsPerMaid: number;
  cleaned: number;
  leftover: number;
  infested: number;
  outOfReach: number;
  hasInfested: boolean;
  hasOutOfReach: boolean;
  recovery: boolean;
}

export function housekeepingDisplayLines(c: HousekeepingDisplay, advises: boolean): Lines {
  if (c.status !== "adequate" && c.status !== "nominalShortfall" && c.status !== "observedShortfall") return [];
  const out: Lines = [
    html`<div>Fields ${c.maidsPerUnit} maids, each cleaning up to ~${c.roomsPerMaid} rooms a day when travel is short. Tower: ${c.crews} crew${c.crews === 1 ? "" : "s"} (${c.maids} maid${c.maids === 1 ? "" : "s"}) for ${c.rooms} hotel room(s).</div>`,
  ];
  if (c.status === "observedShortfall") {
    out.push(
      html`<div style="color:${bad}">Falling behind: ${c.leftover} room(s) went unserved yesterday (${c.cleaned} cleaned).${fixOf(advises, "Add another Housekeeping unit or improve staff transport.")}</div>`,
    );
  } else if (c.status === "nominalShortfall") {
    out.push(
      html`<div style="color:${bad}">Likely under capacity: rooms may pile up dirty.${fixOf(advises, "Add another Housekeeping unit.")}</div>`,
    );
  }
  if (c.hasInfested) {
    out.push(
      html`<div style="color:${bad}">${c.infested} room(s) are infested; cleaning can't recover them.${fixOf(advises, c.recovery ? "Call an exterminator, or bulldoze and rebuild." : "Bulldoze and rebuild to clear them.")}</div>`,
    );
  }
  if (c.hasOutOfReach) {
    out.push(
      html`<div style="color:${bad}">${c.outOfReach} room(s) are out of staff reach and can never be cleaned.${fixOf(advises, "Extend a service elevator or stairs to their floors.")}</div>`,
    );
  }
  return out;
}

export interface ParkingDisplay {
  status: string | undefined;
  shortage: boolean;
  have: number;
  total: number;
  offices: number;
  suites: number;
}

export function parkingDisplayLines(c: ParkingDisplay, advises: boolean): Lines {
  if (c.status === "disconnected")
    return [
      html`<div style="color:${bad}">Ramp access: none. This space is dead (no relief).${fixOf(advises, "Chain it to a Parking Ramp.")}</div>`,
    ];
  if (c.status !== "ramp" && c.status !== "connected") return [];
  const result: Lines = [];
  if (c.status === "connected") result.push(html`<div style="color:${good}">Ramp access: connected.</div>`);
  result.push(
    html`<div style="color:${c.shortage ? bad : good}">Parking demand: ${c.total} needed / ${c.have} available (${c.offices} for offices, ${c.suites} for suites).</div>`,
  );
  return result;
}

/** The tower-wide retail advice (Modern only; Classic sends none),
 *  worded so it never argues with this venue's own verdict: a slow
 *  venue in an under-served tower is told the shoppers are not reaching it,
 *  and a busy venue in an over-built tower is told it is the exception. */
function retailAdviceLine(
  advice: ServiceFacts["retail"]["advice"],
  tier: ServiceFacts["retail"]["tier"],
): string | undefined {
  if (advice === "underServed") {
    return tier === "low"
      ? "The tower's shoppers outstrip its retail space, but few of them reach this venue; check its floor and the way to it."
      : "The tower's shoppers outstrip its retail space; another venue would still sell.";
  }
  if (advice === "overBuilt") {
    return tier === "booming"
      ? "The tower has more retail than its shoppers fill, though this venue still draws well; hold off on new venues."
      : "The tower has more retail than its shoppers fill; add homes, or hold off on new venues, to lift every venue.";
  }
  return undefined;
}

/** The simulation decides the business tier and the tower's pressure; this
 *  only words them. */
export function retailDisplayLines(c: ServiceFacts["retail"]): Lines {
  if (!c.active) return [];
  const today = c.today ?? 0;
  const out: Lines = [
    html`<div>Today's patronage: ${groupDigits(today)} customer${today === 1 ? "" : "s"} <span class="evalbar"><span style="width:${c.barWidth ?? 0}%"></span></span></div>`,
  ];
  if (c.localDemandPct !== null) {
    out.push(html`<div>Local demand: ${c.localDemandPct}% of capacity.</div>`);
    const line = retailAdviceLine(c.advice, c.tier);
    if (line) out.push(html`<div>${line}</div>`);
  }
  const verdict: Record<ServiceFacts["retail"]["tier"], string> = {
    notApplicable: "",
    noData: "Just opened, no data yet.",
    low: "Very few customers.",
    average: "Business is average.",
    booming: "Business is booming.",
  };
  if (verdict[c.tier]) {
    let style: string | typeof nothing = nothing;
    if (c.tier === "low") style = `color:${bad}`;
    else if (c.tier === "booming") style = `color:${good}`;
    out.push(html`<div style=${style}>${verdict[c.tier]}</div>`);
  }
  if (c.profitYest !== null) out.push(html`<div>Yesterday's profit: $${groupDigits(c.profitYest)}.</div>`);
  if (c.rainy) out.push(html`<div>Rain might cause fewer customers.</div>`);
  return out;
}

/** Shoppers: a venue more than two floors from a (sky) lobby and from a
 *  working metro platform loses half its trade. The simulation decides
 *  whether it applies; this only words it. */
export function commercialLobbyLines(c: ServiceFacts["commercial"], advises: boolean): Lines {
  if (c.lobbyFar !== true) return [];
  const fix = fixOf(
    advises,
    "Keep it within 2 floors of the ground, a sky lobby (every 15th floor) or a working Metro platform.",
  );
  return [html`<div style="color:${bad}">Shoppers: too far from a lobby. Traffic is halved.${fix}</div>`];
}

/** The service lines split by where the card puts them: `lines` after the
 *  access and No Rate lines, `trailing` (a venue's trade) last, below any
 *  notice, so a warning reads before the figures. */
export interface ServiceSections {
  readonly lines: readonly TemplateResult[];
  readonly trailing: readonly TemplateResult[];
}

/** The service lines for a room's facts. */
export function serviceSections(facts: ServiceFacts, advises: boolean): ServiceSections {
  const out: Lines = [
    ...hotelRatingLines(facts.hotel.rating),
    ...hotelConditionLines(
      facts.hotel.condition,
      facts.hotel.infestDays ?? NaN,
      facts.hotel.recovery === true,
      advises,
    ),
  ];
  const h = facts.housekeeping;
  out.push(
    ...housekeepingDisplayLines(
      {
        status: h.status,
        crews: h.crews ?? NaN,
        maids: h.maids ?? NaN,
        rooms: h.rooms ?? NaN,
        maidsPerUnit: h.maidsPerUnit ?? NaN,
        roomsPerMaid: h.roomsPerMaid ?? NaN,
        cleaned: h.cleaned ?? NaN,
        leftover: h.leftover ?? NaN,
        infested: h.infested ?? NaN,
        outOfReach: h.outOfReach ?? NaN,
        hasInfested: h.hasInfested === true,
        hasOutOfReach: h.hasOutOfReach === true,
        recovery: h.recovery === true,
      },
      advises,
    ),
  );
  const p = facts.parking;
  out.push(
    ...parkingDisplayLines(
      {
        status: p.status,
        shortage: p.shortage === true,
        have: p.have ?? NaN,
        total: p.total ?? NaN,
        offices: p.offices ?? NaN,
        suites: p.suites ?? NaN,
      },
      advises,
    ),
  );
  out.push(...commercialLobbyLines(facts.commercial, advises));
  return { lines: out, trailing: retailDisplayLines(facts.retail) };
}

/** A recycling center's card facts: the population the centers serve (the
 *  one the verdict used), what they process, the bins' fill from 0 to 1 and
 *  whether the demand is met. */
export interface RecyclingFacts {
  readonly population: number;
  readonly capacity: number;
  readonly fill: number;
  readonly demandMet: boolean;
}

/** A recycling center's lines: its fill and the capacity verdict, with the fix
 *  where `advises`. */
export function recyclingLines(c: RecyclingFacts, advises: boolean): Lines {
  const over = advises
    ? "Build another center: tenant ratings fall while trash piles up, and 4★ requires demand met."
    : "Tenant ratings fall while trash piles up, and 4★ requires demand met.";
  return [
    html`<div>Fill: ${Math.round(c.fill * 100)}%. Truck collects each morning.</div>`,
    c.demandMet
      ? html`<div style="color:${good}">Capacity: ${groupDigits(c.population)}/${groupDigits(c.capacity)} population; demand met.</div>`
      : html`<div style="color:${bad}">Over capacity: ${groupDigits(c.population)} population vs ${groupDigits(c.capacity)} processed. ${over}</div>`,
  ];
}
