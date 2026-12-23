/**
 * The recording question, as every Verticopolis site asks it once (owner's
 * pick, 2026-12-22): a small Win95 window at the bottom right that leaves the
 * page usable. OK and No thanks answer it; its ✕ counts as No thanks. The
 * words are the caller's, so the game can say where its Privacy link is; a
 * paragraph can hold that link as `privacyLink` (`privacy.ts`), which opens
 * the Privacy window.
 *
 * Cost: nothing runs until the window shows; it is drawn once.
 */
import { html, nothing, render, type TemplateResult } from "lit-html";

/** How the visitor answered: `yes`, `no`, or `close` (the ✕, read as no). */
export type PromptAnswer = "yes" | "no" | "close";

/** One paragraph of the window's text; a string is plain text. */
export type PromptParagraph = string | TemplateResult;

/** What the window says and where it reports. */
export interface ConsentPrompt {
  /** The element id the window takes, so a second show finds the first. */
  readonly id: string;
  /** The title bar's words. */
  readonly title: string;
  /** The question, drawn bold above the text. */
  readonly question: string;
  readonly paragraphs: readonly PromptParagraph[];
  /** A privacy page, linked in the button row and opened in a new tab. Leave
   *  it out when the text links the Privacy window instead. */
  readonly privacyHref?: string;
  /** Runs once, after the window is gone. */
  readonly onAnswer: (answer: PromptAnswer) => void;
  /** How far up from the bottom edge the window sits, in pixels. */
  readonly bottom?: number;
}

/** Both answers share one width, and on a touch screen one 44px height, so OK
 *  is as easy to tap as No thanks. */
function actionSize(): string {
  const touch = globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
  return touch ? "min-width:7em;min-height:44px" : "min-width:7em";
}

/** The window's title bar, words and buttons. */
export function consentPromptTemplate(p: ConsentPrompt, answer: (a: PromptAnswer) => void): TemplateResult {
  const size = actionSize();
  const titleId = `${p.id}-title`;
  return html`<section
    id=${p.id}
    class="win"
    role="dialog"
    aria-labelledby=${titleId}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key === "Escape") answer("close");
    }}
    style="position:fixed;right:8px;bottom:${p.bottom ?? 8}px;width:min(400px, calc(100vw - 16px));z-index:60;font-size:12.5px"
  >
    <div class="win-title">
      <span id=${titleId}>${p.title}</span
      ><button type="button" class="btn xs tap-reach" aria-label="Close" @click=${() => answer("close")}>✕</button>
    </div>
    <div style="padding:10px 12px 8px">
      <p style="margin:0 0 8px"><b>${p.question}</b></p>
      ${p.paragraphs.map((text) => html`<p style="margin:0 0 8px">${text}</p>`)}
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end">
        ${
          p.privacyHref === undefined
            ? nothing
            : html`<a style="margin-right:auto" href=${p.privacyHref} target="_blank" rel="noopener noreferrer"
              >Privacy<span class="visually-hidden"> (opens in a new tab)</span></a
            >`
        }
        <button type="button" class="btn" style=${size} data-act="no" @click=${() => answer("no")}>No thanks</button>
        <button type="button" class="btn" style=${size} data-act="yes" @click=${() => answer("yes")}>OK</button>
      </div>
    </div>
  </section>`;
}

/** Show the window at the end of the page, unless it is already up. Returns a
 *  function that takes it down unanswered. */
export function showConsentPrompt(p: ConsentPrompt, doc: Document = document): () => void {
  const existing = doc.getElementById(p.id);
  if (existing) return () => existing.remove();
  // Drawn into a fragment of its own, then placed, so it never shares the
  // page's render slot.
  const frag = doc.createDocumentFragment();
  let done = false;
  const take = () => doc.getElementById(p.id)?.remove();
  const answer = (a: PromptAnswer) => {
    if (done) return;
    done = true;
    take();
    p.onAnswer(a);
  };
  render(consentPromptTemplate(p, answer), frag);
  doc.body.append(frag);
  return () => {
    done = true;
    take();
  };
}
