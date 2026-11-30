import { html, type TemplateResult } from "lit-html";
import type { FacilityKind, RenderCatalog } from "../render/renderModel";
import { findCatalogFacility } from "../render/catalogIndex";
import {
  accessCopy,
  amenityCopy,
  farWalkCopy,
  gripeCopy,
  lobbyWarningCopy,
  noRateCopy,
  noticeCopy,
  wontLeaseCopy,
  type GripeCopyFacts,
} from "./problemCopy";
import type { ServiceSections } from "./serviceLines";

/**
 * A room card's problem lines: the access and No Rate lines, a long walk,
 * the lobby advice, the main gripe, why an empty room won't lease, a notice
 * and the amenity helping the room, with the service lines in their places.
 * The game hands over the facts its simulation decided; this words them and
 * puts them in order for `unitCardTemplate`'s `lines`.
 */

/** A page of the game's manual a problem line can link to. */
export type ProblemTopic =
  | "rent"
  | "noise"
  | "elevatorWaits"
  | "walkwayWaits"
  | "shops"
  | "recycling"
  | "parking"
  | "access"
  | "farWalk"
  | "lobby"
  | "wontLease"
  | "notice";

/** The elevator with the most room for cars on the room's floor. */
export interface RoomyShaftFacts {
  readonly kind: FacilityKind;
  readonly bottom: number;
  readonly top: number;
  readonly cars: number;
  readonly maxCars: number;
}

/** What holds a room's satisfaction down most. */
export interface GripeFacts {
  /** A move-out reason ("congestion", "noise", "rent" and the rest). */
  readonly cause: string;
  /** What jams the floor, for congestion ("elevator", "stairs", "escalator",
   *  "walkways" or "none"); null otherwise. */
  readonly binding: string | null;
  readonly elevatorHere: boolean;
  readonly adjacent: boolean;
  readonly club: boolean;
  /** A service's share of the tower (0 to 1), or null. */
  readonly coverage: number | null;
  readonly floorReachable: boolean;
  readonly roomyShaft: RoomyShaftFacts | null;
}

/** A room's problem facts, as the game's simulation reports them; each part
 *  is null where it does not apply. */
export interface RoomProblemFacts {
  /** "notConnected", "cutOff", "reachable" or "noRoute". */
  readonly access: string | null;
  /** "occupied" or "offMarket". */
  readonly noRate: string | null;
  readonly farWalk: boolean;
  readonly lobby: {
    readonly distance: number;
    readonly sinking: boolean;
    readonly slotFloor: number | null;
    readonly onSlot: boolean;
    readonly needsSupport: boolean;
    readonly clearFirst: boolean;
  } | null;
  readonly gripe: GripeFacts | null;
  readonly wontLease: { readonly carry: number; readonly gripe: GripeFacts | null } | null;
  readonly notice: {
    readonly reason: string;
    readonly minutesLeft: number;
    readonly satisfaction: number;
    readonly keepAt: number;
  } | null;
  readonly amenity: { readonly kind: FacilityKind; readonly lift: number } | null;
}

/** How the lines are worded and linked. */
export interface ProblemLineOptions {
  /** The catalog's `rules.advisesFixes`: Modern says what to do about a
   *  problem as well as what it is; Classic names the cause only. */
  readonly advises: boolean;
  /** The catalog's `rules.quotesLobbyDistance`. */
  readonly quotesDistance: boolean;
  /** Names the elevator and the amenity a line mentions. */
  readonly catalog: RenderCatalog;
  /** The Help link after a line that names a problem the manual answers;
   *  none without it. */
  readonly help?: (topic: ProblemTopic) => TemplateResult;
}

/** A room card's problem lines in two halves: `head` runs to the lobby
 *  advice and `tail` holds the gripes, the notice, the amenity and a venue's
 *  trade, so lines read later can go between them (`joinProblemParts`).
 *  `lines` is the two joined, built once so a kept card costs no copy. */
export interface ProblemParts {
  readonly head: readonly TemplateResult[];
  readonly tail: readonly TemplateResult[];
  readonly lines: readonly TemplateResult[];
}

/** No lines, for a room the simulation sent no facts about. */
export const NO_PROBLEM_PARTS: ProblemParts = Object.freeze({ head: [], tail: [], lines: [] });

const bad = "var(--bad)";
const good = "var(--good)";

/** The manual's page for a gripe's cause and, for congestion, what jammed;
 *  undefined for a cause with no single page. */
export function gripeTopic(cause: string, binding?: string | null): ProblemTopic | undefined {
  switch (cause) {
    case "rent":
      return "rent";
    case "noise":
      return "noise";
    case "congestion":
      return binding === "walkways" || binding === "stairs" || binding === "escalator"
        ? "walkwayWaits"
        : "elevatorWaits";
    case "unmetDemand":
      return "shops";
    case "trash":
      return "recycling";
    case "parking":
    case "homeParking":
      return "parking";
    default:
      return undefined;
  }
}

/** The card's lines with `between` in their place, after the lobby advice
 *  and above any gripe or notice. */
export function joinProblemParts(
  parts: ProblemParts,
  between?: () => readonly TemplateResult[],
): readonly TemplateResult[] {
  return between ? [...parts.head, ...between(), ...parts.tail] : parts.lines;
}

/** The problem lines for room `facts`, with its `service` sections (null for
 *  none) in their places. */
export function problemParts(
  facts: RoomProblemFacts,
  service: ServiceSections | null,
  opts: ProblemLineOptions,
): ProblemParts {
  const { advises } = opts;
  const name = (kind: FacilityKind): string | undefined => findCatalogFacility(opts.catalog, kind)?.name;
  const line = (copy: string, color?: string, topic?: ProblemTopic): TemplateResult => {
    const help = topic && opts.help ? opts.help(topic) : "";
    return color ? html`<div style="color:${color}">${copy}${help}</div>` : html`<div>${copy}${help}</div>`;
  };
  const gripe = (g: GripeFacts | null): { copy: string; topic?: ProblemTopic } | undefined => {
    if (!g) return undefined;
    const s = g.roomyShaft;
    const copyFacts: GripeCopyFacts = {
      cause: g.cause,
      advises,
      binding: g.binding ?? undefined,
      elevatorHere: g.elevatorHere,
      adjacent: g.adjacent,
      club: g.club,
      coverage: g.coverage,
      floorReachable: g.floorReachable,
      roomyShaft: s
        ? { name: name(s.kind) ?? "elevator", bottom: s.bottom, top: s.top, cars: s.cars, maxCars: s.maxCars }
        : undefined,
    };
    const copy = gripeCopy(copyFacts);
    return copy === undefined ? undefined : { copy, topic: gripeTopic(g.cause, g.binding) };
  };

  const head: TemplateResult[] = [];
  const access = accessCopy(facts.access ?? "", advises);
  if (access) head.push(access.bad ? line(access.text, bad, "access") : line(access.text, good));
  const rate = noRateCopy(facts.noRate ?? "");
  if (rate) head.push(line(rate));
  if (service) head.push(...service.lines);
  if (facts.farWalk) head.push(line(farWalkCopy(advises), bad, "farWalk"));
  const lobby = facts.lobby;
  if (lobby) {
    const hasSlot = lobby.slotFloor !== null;
    const advice = lobbyWarningCopy({
      sinking: lobby.sinking,
      advises,
      quotesDistance: opts.quotesDistance,
      distance: lobby.distance,
      slotFloor: lobby.slotFloor ?? undefined,
      onSlot: lobby.onSlot,
      needsSupport: lobby.needsSupport,
      clearFirst: lobby.clearFirst,
    });
    head.push(line(advice, lobby.sinking || hasSlot ? bad : undefined, "lobby"));
  }

  const tail: TemplateResult[] = [];
  const main = gripe(facts.gripe);
  if (main) tail.push(line(`Main gripe: ${main.copy}`, bad, main.topic));
  if (facts.wontLease) {
    const lease = gripe(facts.wontLease.gripe);
    tail.push(line(wontLeaseCopy(lease?.copy, facts.wontLease.carry, advises), bad, lease?.topic ?? "wontLease"));
  }
  const notice = facts.notice;
  if (notice) {
    const said = noticeCopy({ ...notice, advises });
    // A relocation is a life event no fix keeps, so its notice has no link.
    const topic = notice.reason === "relocation" ? undefined : "notice";
    said.forEach((copy, index) => tail.push(index === 0 ? line(copy, bad, topic) : line(copy)));
  }
  const amenity = facts.amenity;
  if (amenity && amenity.lift > 0) tail.push(line(amenityCopy(name(amenity.kind) ?? "amenity", amenity.lift), good));
  if (service) tail.push(...service.trailing);
  return { head, tail, lines: [...head, ...tail] };
}
