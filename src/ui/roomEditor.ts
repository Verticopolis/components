import { html, nothing, type TemplateResult } from "lit-html";
import type { FacilityKind, RenderCatalog, UnitState } from "../render/renderModel";
import { catalogFacility, catalogOpenAt } from "../render/catalogIndex";
import { isCommercialKind } from "../presentation/viewKinds";
import { editorActionRow, editorCardTemplate, editorFact } from "./editorCard";
import { groupDigits } from "./format";
import { iconTemplate } from "./icons";
import { occupantsText } from "./inspectCard";
import { rungPickerTemplate, type PriceRung, type RungChoice } from "./rungPicker";

/**
 * The room's editor card: where it is, how it is doing, what it charges, and
 * the buttons the game offers (rename, price, set all, films, ticket price,
 * variety, sell). A pure function of the room's facts, the catalog and the
 * game's options, rendered every refresh: lit patches only the values that
 * changed, so the rename input and the buttons keep their elements between
 * refreshes. Each button hands its action to the game's `act`, and the game
 * runs the command. The game words what its catalog prices (the price line,
 * the films, the ticket price), since those come from its economy; the card
 * draws the rest. `data-edit` and `data-field` mark buttons and live values
 * for tests and tools. A shaft's card is `shaftEditor.ts`.
 */

/** A button the card can carry, besides the films the game names. */
export type RoomEditAction = "rename" | "price" | "batchKind" | "ticketPrice" | "changeVariety" | "sell";

/** A room's facts, as the game's simulation reports them. */
export interface RoomEditorFacts {
  readonly id: number;
  readonly kind: FacilityKind;
  readonly floor: number;
  readonly state: UnitState;
  readonly satisfaction: number;
  /** The people inside a tenant room. */
  readonly occupants: number;
  /** The customers inside a shop or venue now, or null for a venue nobody
   *  visits in person. */
  readonly customersIn: number | null;
  /** The household a room carries, when its kind sizes its own. */
  readonly residents: number | null;
  /** An office's workers still on their way in, or null. */
  readonly workersComing: number | null;
  /** The player's name for the room. */
  readonly label: string;
  /** A shop's specific name ("Chinese Cafe"), or null. */
  readonly subtype: string | null;
  /** Whether the room's floor connects to the lobby. */
  readonly served: boolean;
  /** Whether its people can finish the trip there. */
  readonly reachable: boolean;
}

/** A room's price on a ladder: the rung picker, off while the price is
 *  locked (a sold condo), when it shows why it cannot change. */
export interface RoomPriceLadder {
  readonly shape: "ladder";
  readonly rungs: readonly PriceRung[];
  readonly current: RungChoice;
  readonly ariaLabel: string;
  readonly locked: boolean;
}

/** A room's price on a band: the – and + buttons, named by `noun` ("rent",
 *  "price"). */
export interface RoomPriceBand {
  readonly shape: "band";
  readonly noun: string;
}

/** What the room charges, worded by the game. */
export interface RoomPrice {
  /** The fact's label ("Quarterly rent", "Sale price", "Room rate"). */
  readonly label: string;
  /** Its value ("$150,000", "No Rate"). */
  readonly value: string;
  /** The control that changes it, or null where it cannot change and shows
   *  no control. */
  readonly control: RoomPriceLadder | RoomPriceBand | null;
}

/** A button the game names and words. */
export interface RoomButton {
  readonly action: string;
  readonly label: string;
}

/** One screen of a theater: its films to book (none while it is not open)
 *  and the button that steps the film it books again. */
export interface RoomScreen {
  /** The line over its films where a theater has more than one screen. */
  readonly heading: string | null;
  readonly films: readonly RoomButton[];
  readonly rebook: RoomButton | null;
}

/** A theater's rows and buttons, worded by the game from its catalog. */
export interface RoomCinema {
  /** The facts it adds ("Now showing", "Days showing"). */
  readonly facts: readonly { readonly label: string; readonly value: string | number; readonly field: string }[];
  readonly screens: readonly RoomScreen[];
  /** The ticket price button, where the mode has one. */
  readonly ticket: RoomButton | null;
}

/** What the game gives the card besides the facts. */
export interface RoomEditorOptions {
  /** The buttons the game offers. Rename shows on an office or a condo,
   *  Change variety on a shop, fast food or restaurant. */
  readonly offers: ReadonlySet<RoomEditAction>;
  /** The tower clock's hour, which says whether a venue is open. */
  readonly hour: number;
  /** What the room charges, or null for a kind the mode does not price. */
  readonly price: RoomPrice | null;
  /** A theater's rows and buttons, or null. */
  readonly cinema?: RoomCinema | null;
  /** What the player gets back for selling the room. */
  readonly resale: number;
  /** Whether the room's kind draws commuters or visitors, so its problem
   *  lines carry an access line. On a phone, which folds the problem lines
   *  in (`diag`), that line stands in for the Elevator access row. */
  readonly accessLine: boolean;
  /** A phone's card, which folds in the problem lines. */
  readonly mobile?: boolean;
  readonly diag?: readonly TemplateResult[];
  /** Runs a button's action: a {@link RoomEditAction}, a price step
   *  (`rentDown`, `rentUp`), a pick on the rung picker (`rung`), or a
   *  {@link RoomButton}'s action. */
  act(action: string): void;
  /** The ✕. */
  close(): void;
}

/** The states a room is rented in. */
const TENANTED: ReadonlySet<UnitState> = new Set<UnitState>(["occupied", "vacating"]);

/** The access row: Yes, No, or No route where the floor connects but its
 *  people cannot finish the trip. */
function accessFact(u: RoomEditorFacts, accessLine: boolean): TemplateResult {
  const cutOff = u.served && accessLine && !u.reachable;
  let text = "Yes";
  if (!u.served) text = "No";
  else if (cutOff) text = "No route";
  const color = u.served && !cutOff ? "var(--good)" : "var(--bad)";
  return editorFact("Elevator access", html`<span style="color:${color}">${text}</span>`, "served");
}

/** The price control and the Set all button. */
function priceActions(
  name: string,
  price: RoomPrice | null,
  offers: ReadonlySet<RoomEditAction>,
  act: (action: string) => () => void,
): TemplateResult[] {
  const control = price?.control;
  if (!control || !offers.has("price")) return [];
  const rows: TemplateResult[] = [];
  if (control.shape === "ladder") {
    rows.push(
      editorActionRow(
        rungPickerTemplate({
          id: "ed-rung",
          rungs: control.rungs,
          current: control.current,
          ariaLabel: control.ariaLabel,
          disabled: control.locked,
          onChange: act("rung"),
        }),
      ),
    );
    if (control.locked) return rows;
  } else {
    rows.push(
      editorActionRow(
        html`<button class="btn" data-edit="rentDown" @click=${act("rentDown")}>– ${control.noun}</button><button class="btn" data-edit="rentUp" @click=${act("rentUp")}>+ ${control.noun}</button>`,
      ),
    );
  }
  if (offers.has("batchKind")) {
    rows.push(
      editorActionRow(
        html`<button class="btn" data-edit="batchKind" @click=${act("batchKind")}>Set all ${name.toLowerCase()}s…</button>`,
      ),
    );
  }
  return rows;
}

/** A theater's film, rebook and ticket buttons. */
function cinemaActions(
  cinema: RoomCinema,
  offers: ReadonlySet<RoomEditAction>,
  act: (action: string) => () => void,
): TemplateResult[] {
  const rows: TemplateResult[] = [];
  const button = (b: RoomButton) =>
    html`<button class="btn" data-edit=${b.action} @click=${act(b.action)}>${b.label}</button>`;
  for (const screen of cinema.screens) {
    if (screen.films.length) {
      if (screen.heading) rows.push(html`<div class="ed-screen">${screen.heading}</div>`);
      rows.push(editorActionRow(html`${screen.films.map(button)}`));
    }
    if (screen.rebook) rows.push(editorActionRow(button(screen.rebook)));
  }
  if (cinema.ticket && offers.has("ticketPrice")) rows.push(editorActionRow(button(cinema.ticket)));
  return rows;
}

/** The room's editor card. */
export function roomEditorTemplate(
  u: RoomEditorFacts,
  catalog: RenderCatalog,
  opts: RoomEditorOptions,
): TemplateResult {
  const mobile = opts.mobile ?? false;
  const diag = opts.diag ?? [];
  const offers = opts.offers;
  const act = (action: string) => () => opts.act(action);
  const f = catalogFacility(catalog, u.kind);
  const floorLabel = u.floor >= 1 ? `Floor ${u.floor}` : `Basement ${1 - u.floor}`;
  const rows: TemplateResult[] = [editorFact("Location", floorLabel), editorFact("Status", u.state, "status")];
  // A venue counts its customers now (closed outside its hours); a vacant or
  // unbuilt one says so in its Status. Other rooms count their people against
  // their full count (a household that sizes itself, or the catalog's).
  if (isCommercialKind(u.kind) && f.population > 0) {
    const closed = TENANTED.has(u.state) && !catalogOpenAt(f, opts.hour);
    if (u.customersIn !== null)
      rows.push(editorFact("Customers", `${u.customersIn}${closed ? " (closed)" : ""}`, "customers"));
  } else if (f.population) {
    const full = f.ownHousehold === true && u.residents != null ? u.residents : f.population;
    rows.push(editorFact("Occupants", occupantsText(u.occupants, full, u.workersComing), "occupants"));
  }
  // A phone's folded-in access line says this already, except on a kind
  // with no access line (a service room), whose row is its only one.
  if (!mobile || !opts.accessLine) rows.push(accessFact(u, opts.accessLine));
  const evalPct = Math.round(u.satisfaction * 100);
  rows.push(
    editorFact("Eval", html`<span class="evalbar"><span style="width:${evalPct}%"></span></span> ${evalPct}%`, "eval"),
  );
  if (opts.price) rows.push(editorFact(opts.price.label, opts.price.value, "rent"));
  for (const fact of opts.cinema?.facts ?? []) rows.push(editorFact(fact.label, fact.value, fact.field));
  if (u.state === "gutted") {
    rows.push(editorFact("Scrap value", "$0"));
    // The icon hides from screen readers, so a hidden word keeps the cue.
    rows.push(
      editorFact(
        html`${iconTemplate("warning")}<span class="visually-hidden">Warning</span>`,
        "Gutted: bulldoze and rebuild.",
      ),
    );
  } else {
    rows.push(editorFact("Resale value", `$${groupDigits(opts.resale)}`));
  }

  const actions: TemplateResult[] = [];
  if (offers.has("rename") && (u.kind === "office" || u.kind === "condo")) {
    // `value` sets the input's default, so a refresh while the player types
    // keeps their text and caret.
    actions.push(
      editorActionRow(
        html`<input class="field" id="ed-name" value=${u.label} /><button class="btn" data-edit="rename" @click=${act("rename")}>Rename</button>`,
      ),
    );
  }
  actions.push(...priceActions(f.name, opts.price, offers, act));
  if (opts.cinema) actions.push(...cinemaActions(opts.cinema, offers, act));
  if (offers.has("changeVariety") && (u.kind === "shop" || u.kind === "fastFood" || u.kind === "restaurant")) {
    actions.push(
      editorActionRow(
        html`<button class="btn" data-edit="changeVariety" @click=${act("changeVariety")}>Change variety ▸</button>`,
      ),
    );
  }
  if (offers.has("sell")) {
    actions.push(
      editorActionRow(html`<button class="btn danger" data-edit="sell" @click=${act("sell")}>Sell / Bulldoze</button>`),
    );
  }
  const block = diag.length ? html`<div class="ed-diagnostics" data-field="diagnostics">${diag}</div>` : nothing;
  return editorCardTemplate({
    key: `unit:${u.id}`,
    title: u.subtype ?? f.name,
    facts: rows,
    block,
    actions,
    close: () => opts.close(),
  });
}
