import { html, render, type TemplateResult } from "lit-html";
import { repeat } from "lit-html/directives/repeat.js";
import { messageWithIcons } from "./icons";

/**
 * The Bulletin's log: a tower's news, newest line on top, each line colored
 * by its kind (good, bad, money or plain info) with its known leading emoji
 * drawn as the matching pixel icon. A game hands it lines as its simulation
 * writes them; this package never reads a simulation.
 *
 * The lines are a lit-html template over a bounded list. A new batch adds
 * its lines on top and drops the oldest past the cap, and lit's keyed
 * `repeat` moves no line it has already drawn, so the DOM holds at most
 * `cap` lines however long a session runs. A reader scrolled back through
 * older lines keeps their place as new ones arrive above them.
 *
 * Cost: one keyed diff of at most `cap` lines per batch, and a batch comes
 * only when the game's news moves, never per frame.
 */

/** A line's kind, which sets its color. */
export type BulletinKind = "info" | "good" | "bad" | "money";

/** One line of news. The text is shown as text, never parsed as markup. */
export interface BulletinEntry {
  readonly text: string;
  readonly kind: BulletinKind;
}

/** How many lines the log keeps drawn: the engine's own news ring. */
export const BULLETIN_CAP = 300;

interface Keyed extends BulletinEntry {
  readonly id: number;
}

/** The well the lines are drawn in. A screen reader hears new lines through
 *  its polite live region. */
export function bulletinWellTemplate(): TemplateResult {
  return html`<div class="well bulletin-log" role="log" aria-live="polite" aria-label="Tower bulletin"></div>`;
}

/** The lines, newest first. */
export function bulletinLinesTemplate(lines: readonly Keyed[]): TemplateResult {
  return html`${repeat(
    lines,
    (l) => l.id,
    (l) => html`<div class="log-line ${l.kind}">${messageWithIcons(l.text)}</div>`,
  )}`;
}

/** A tower's news in one well. */
export class BulletinLog {
  readonly #well: HTMLElement;
  readonly #cap: number;
  #lines: Keyed[] = [];
  #next = 0;

  constructor(well: HTMLElement, cap = BULLETIN_CAP) {
    this.#well = well;
    this.#cap = Math.max(1, cap);
  }

  /** Start over with a tower's whole log, oldest first (a load, a new tower,
   *  an undo). Opens on the newest line. */
  reset(oldestFirst: readonly BulletinEntry[]): void {
    this.#lines = [];
    this.#put(oldestFirst);
    render(bulletinLinesTemplate(this.#lines), this.#well);
    this.#well.scrollTop = 0;
  }

  /** Add the lines the tower wrote since the last batch, oldest first. */
  add(oldestFirst: readonly BulletinEntry[]): void {
    if (oldestFirst.length === 0) return;
    const well = this.#well;
    // A reader at the top sees the new lines; one scrolled back keeps the
    // lines they were reading by moving down as far as the new lines grew.
    const heightBefore = well.scrollTop > 0 ? well.scrollHeight : -1;
    this.#put(oldestFirst);
    render(bulletinLinesTemplate(this.#lines), well);
    if (heightBefore >= 0) well.scrollTop += well.scrollHeight - heightBefore;
  }

  /** The newest line, or undefined while the log is empty. */
  get newest(): BulletinEntry | undefined {
    return this.#lines[0];
  }

  /** How many lines are drawn. */
  get size(): number {
    return this.#lines.length;
  }

  #put(oldestFirst: readonly BulletinEntry[]): void {
    const added = oldestFirst.slice(-this.#cap).map((e) => ({ text: e.text, kind: e.kind, id: this.#next++ }));
    this.#lines = added.reverse().concat(this.#lines);
    if (this.#lines.length > this.#cap) this.#lines.length = this.#cap;
  }
}
