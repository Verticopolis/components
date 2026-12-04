/**
 * Scenario lists: the pieces a game draws its scenarios with, and the launch
 * window that lists them as numbered rows.
 *
 * A scenario here is what the caller says it is: a title, a few facts (its
 * rules, its length), a brief, its goals with three marks each, the best
 * result kept so far (none, Bronze, Silver or Gold) and, when it is not open
 * yet, why. The list never reads a save or a simulation; the caller works
 * the entries out and draws them again when they change.
 *
 * The same entries fill both ways in: the launch window
 * ({@link scenarioLaunchTemplate}), one large window a game can open on, and
 * the New Scenario dialog (`windows/newScenario`), a list box beside the
 * picked scenario's details. Every action is a button or a single press, so
 * nothing needs a double-click.
 *
 * The look is `styles/game/scenario-list.css`, which this module imports.
 *
 * Cost: nothing runs until a template is drawn; drawing is one pass over the
 * entries.
 */
import "../styles/game/scenario-list.css";
import { html, nothing, svg, type TemplateResult } from "lit-html";
import { iconTemplate, type IconName } from "./icons";

/** The best result kept: 0 before a win, then Bronze, Silver and Gold. */
export type ScenarioTier = 0 | 1 | 2 | 3;

/** The three marks' names, in order: the medals a result earns. */
export const SCENARIO_TIER_NAMES = ["Bronze", "Silver", "Gold"] as const;

/** Each mark's metal, the class its medal wears once won. */
const METALS = ["bronze", "silver", "gold"] as const;

/** The medal, drawn one unit per pixel on a 16-pixel grid and shown at 16
 *  pixels (or a whole multiple), so every block lands on a whole pixel: the
 *  ribbon's two straps, the disc's face, a glint on the face, and the disc's rim. Each part is its own
 *  path so the sheet can color it (the ribbon, the metal's face and rim). */
const MEDAL_RIBBON = "M3 1h3v1H3zM4 2h3v1H4zM5 3h3v1H5zM6 4h2v2H6zM10 1h3v1h-3zM9 2h3v1H9zM8 3h3v1H8zM8 4h2v2H8z";
const MEDAL_FACE = "M6 7h4v1H6zM4 8h8v6H4zM6 14h4v1H6z";
const MEDAL_GLINT = "M5 8h2v1H5zM5 9h1v1H5z";
const MEDAL_RIM = "M6 6h4v1H6zM4 7h2v1H4zM10 7h2v1h-2zM3 8h1v6H3zM12 8h1v6h-1zM4 14h2v1H4zM10 14h2v1h-2zM6 15h4v1H6z";

/** One medal: lit in mark `i`'s metal when `won`, else a dim outline. */
function medalTemplate(i: number, won: boolean, title?: string): TemplateResult {
  return html`<span class=${won ? `scn-medal won ${METALS[i]}` : "scn-medal"} title=${title ?? nothing}
    >${svg`<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path class="scn-medal-ribbon" d=${MEDAL_RIBBON}></path><path class="scn-medal-face" d=${MEDAL_FACE}></path><path class="scn-medal-glint" d=${MEDAL_GLINT}></path><path class="scn-medal-rim" d=${MEDAL_RIM}></path></svg>`}</span
  >`;
}

/** One mark of a goal, such as "At most 25%", and whether the best run reached it. */
export interface ScenarioMark {
  readonly text: string;
  readonly earned: boolean;
}

/** One goal: its name and its Bronze, Silver and Gold marks, in that order. A
 *  goal with fewer marks leaves the later cells empty, unless it is `needed`. */
export interface ScenarioGoal {
  readonly label: string;
  readonly marks: readonly ScenarioMark[];
  /** A pass-or-fail goal: its one mark is needed for every medal, so the
   *  table spans it across all three columns and says so. */
  readonly needed?: boolean;
}

/** One fact about a scenario, such as Rules: Classic. */
export interface ScenarioFact {
  readonly label: string;
  readonly value: string;
}

/** A scenario as the lists draw it. */
export interface ScenarioEntry {
  readonly id: string;
  readonly title: string;
  /** Such as Rules and Length; the rows join the values on one line. */
  readonly facts: readonly ScenarioFact[];
  /** The situation, a sentence or two. */
  readonly brief: string;
  readonly best: ScenarioTier;
  /** Why it is not open yet, as a sentence; null when it is open. */
  readonly locked: string | null;
  readonly goals: readonly ScenarioGoal[];
}

/** The best result in words: "Best result: Silver", "Not finished yet" or "Locked". */
export function scenarioBestText(entry: Pick<ScenarioEntry, "best" | "locked">): string {
  if (entry.locked !== null) return "Locked";
  return entry.best === 0 ? "Not finished yet" : `Best result: ${SCENARIO_TIER_NAMES[entry.best - 1]}`;
}

/** One mark's medal, won, such as a goal window's checklist sets beside the
 *  mark's name: 1 bronze, 2 silver, 3 gold. */
export function scenarioMedalTemplate(tier: 1 | 2 | 3): TemplateResult {
  return medalTemplate(tier - 1, true);
}

/** The three marks as a shelf of medals, bronze, silver and gold, lit up to
 *  the best result, with its name beside them so the result never rests on
 *  color alone (the count and the word say it too). */
export function scenarioMedalsTemplate(entry: Pick<ScenarioEntry, "best" | "locked">): TemplateResult {
  const word = entry.best === 0 ? "Not won yet" : SCENARIO_TIER_NAMES[entry.best - 1];
  return html`<span class="scn-medals" role="img" aria-label=${scenarioBestText(entry)}
    ><span class="scn-medal-row" aria-hidden="true"
      >${SCENARIO_TIER_NAMES.map((name, i) => medalTemplate(i, entry.best > i, name))}</span
    ><span class="scn-medal-word" aria-hidden="true">${word}</span></span
  >`;
}

/** One mark's cell: a tick when the best run reached it, the mark, and `after`. */
function markCell(m: ScenarioMark, span: number, after: TemplateResult | typeof nothing): TemplateResult {
  return html`<td class=${m.earned ? "earned" : nothing} colspan=${span > 1 ? span : nothing}>
    <span class="scn-tick" aria-hidden="true">${m.earned ? "✓" : ""}</span>${m.text}${
      m.earned ? html`<span class="scn-hidden"> (reached)</span>` : nothing
    }${after}
  </td>`;
}

/** The goals as a table: each goal's name, then its Bronze, Silver and Gold
 *  marks, with a tick on each one the best run reached. A `needed` goal's one
 *  mark spans the three columns. */
export function scenarioGoalsTemplate(goals: readonly ScenarioGoal[]): TemplateResult {
  return html`<table class="scn-goals">
    <thead>
      <tr>
        <th scope="col"><span class="scn-hidden">Goal</span></th>
        ${SCENARIO_TIER_NAMES.map(
          (n, i) =>
            html`<th scope="col">
              ${medalTemplate(i, true)}${n}
            </th>`,
        )}
      </tr>
    </thead>
    <tbody>
      ${goals.map(
        (g) =>
          html`<tr>
            <th scope="row">${g.label}</th>
            ${
              g.needed && g.marks[0]
                ? markCell(g.marks[0], 3, html` <span class="scn-needed">Needed for every medal</span>`)
                : SCENARIO_TIER_NAMES.map((_, i) => {
                    const m = g.marks[i];
                    return m ? markCell(m, 1, nothing) : html`<td></td>`;
                  })
            }
          </tr>`,
      )}
    </tbody>
  </table>`;
}

/** A scenario's details: its title, facts and best result, then the
 *  situation and the goals, or why it is not open yet. */
export function scenarioDetailsTemplate(entry: ScenarioEntry): TemplateResult {
  return html`<div class="scn-details">
    <h3 class="scn-h">${entry.title}</h3>
    <dl class="scn-facts">
      ${entry.facts.map((f) => html`<dt>${f.label}</dt><dd>${f.value}</dd>`)}
      <dt>Result</dt>
      <dd>${entry.locked === null ? scenarioMedalsTemplate(entry) : "Locked"}</dd>
    </dl>
    ${
      entry.locked !== null
        ? html`<p class="scn-lock">${entry.locked}</p>`
        : html`<fieldset class="scn-group">
            <legend>Situation</legend>
            <p>${entry.brief}</p>
          </fieldset>
          <fieldset class="scn-group">
            <legend>Goals</legend>
            ${scenarioGoalsTemplate(entry.goals)}
          </fieldset>`
    }
  </div>`;
}

/** What the rows do. */
export interface ScenarioRowsActions {
  /** The row's Play button. */
  readonly play: (id: string) => void;
}

function row(entry: ScenarioEntry, n: number, on: ScenarioRowsActions): TemplateResult {
  const locked = entry.locked !== null;
  return html`<li class=${locked ? "scn-row locked" : "scn-row"}>
    <span class="scn-num" aria-hidden="true">${n}</span>
    <div class="scn-main">
      <div class="scn-head">
        <b class="scn-title">${entry.title}</b>
        <span class="scn-meta">${entry.facts.map((f) => f.value).join(" · ")}</span>
      </div>
      <p class="scn-brief">${locked ? entry.locked : entry.brief}</p>
    </div>
    <div class="scn-side">
      ${
        locked
          ? html`<span class="scn-locked">Locked</span>`
          : html`${scenarioMedalsTemplate(entry)}<button
              type="button"
              class="btn primary"
              aria-label=${`Play ${entry.title}`}
              @click=${() => on.play(entry.id)}
            >
              Play
            </button>`
      }
    </div>
  </li>`;
}

/** The scenarios as numbered rows on a well, each with its brief, its
 *  trophies and a Play button, or why it is not open yet. */
export function scenarioRowsTemplate(entries: readonly ScenarioEntry[], on: ScenarioRowsActions): TemplateResult {
  return html`<ol class="scn-rows well">
    ${entries.map((e, i) => row(e, i + 1, on))}
  </ol>`;
}

/** What the launch window shows. */
export interface ScenarioLaunch {
  /** The title bar's words. */
  readonly title: string;
  /** An icon before the title (`windows/icons`). */
  readonly icon?: IconName;
  /** The heading over the rows, such as "Choose a scenario". */
  readonly heading: string;
  readonly entries: readonly ScenarioEntry[];
  /** What sits under the rows, such as a sandbox's buttons; nothing when left out. */
  readonly foot?: TemplateResult;
}

/** The launch window: one large window with a heading, the numbered rows
 *  and the caller's foot. The caller places it (over a bare desk, say). */
export function scenarioLaunchTemplate(launch: ScenarioLaunch, on: ScenarioRowsActions): TemplateResult {
  return html`<section class="win scn-launch" aria-labelledby="scn-launch-title">
    <div class="win-title">
      ${launch.icon ? iconTemplate(launch.icon, { size: 16 }) : nothing}<span id="scn-launch-title">${launch.title}</span>
    </div>
    <div class="scn-launch-body">
      <h2 class="scn-launch-h">${launch.heading}</h2>
      ${scenarioRowsTemplate(launch.entries, on)}
      ${launch.foot ? html`<div class="scn-foot">${launch.foot}</div>` : nothing}
    </div>
  </section>`;
}
