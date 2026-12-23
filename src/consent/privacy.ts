/**
 * The Privacy window every Verticopolis site opens from its Privacy link or
 * from `#privacy` in the address (the studio's window, 2026-12-23): what is
 * recorded with an OK and what is counted either way, the answer so far,
 * OK and No thanks to change it, the full policy, and Don't count me. A
 * visitor who isn't counted sees only why, with Count me again after Don't
 * count me; a browser that asks sites not to track gets no way to turn it
 * back on here. It sits at the bottom right, takes the keyboard while open,
 * and gives it back to whatever opened it. Closing it in any way leaves the
 * answer as it was.
 *
 * The window keeps the choices in their shared cookies (`answer.ts`,
 * `counting.ts`); the caller's hooks stop or start what runs on the page.
 *
 * Cost: nothing runs until the window opens; it draws on open and on a choice.
 */
import { html, nothing, type TemplateResult } from "lit-html";
import { renderDetached, type Detached } from "../ui/detached";
import { consentAnswer, setConsentAnswer, type ConsentAnswer } from "./answer";
import { countAgain, countingState, stopCounting, type CountingState } from "./counting";
import { forgetRecordingCookies, liveCookiePage, type CookiePage } from "./cookies";

/** The window's element id unless the caller names one. */
export const PRIVACY_WINDOW_ID = "privacy-window";

/** The window's words, the studio's (2026-12-23). `place` is where taps are
 *  recorded, such as "in the game" or "on this site". */
export const PRIVACY_TEXT = {
  askTitle: "Can we record your visit?",
  recorded: (place: string) =>
    `If you say OK, we record your taps, clicks and scrolling ${place}, to see what works. Names and what you type stay hidden. We also use cookies to know when you come back. You can change your answer here at any time. Under 16? Please choose No thanks.`,
  counted:
    "Either way, we count visits, clicks and errors with PostHog, and note your country, main language, browser, system and kind of device. We work out the country from your IP address, and don\u2019t keep the address with our counts.",
  saidYes: "You said OK to recording.",
  saidNo: "You said No thanks, so we don\u2019t record you.",
  policy: "Full privacy policy",
  stop: "Don\u2019t count me",
  notCountedTitle: "You\u2019re not being counted",
  stopped: "We don\u2019t count or record you on this site.",
  browser: "Your browser asks sites not to track you, so we don\u2019t count or record you on this site.",
  again: "Count me again",
} as const;

/** What the window shows. */
export interface PrivacyView {
  readonly id: string;
  readonly state: CountingState;
  readonly answer: ConsentAnswer | null;
  /** Where taps are recorded: "in the game" unless named. */
  readonly place?: string;
  /** The full policy, opened in a new tab; no link when left out. */
  readonly policyHref?: string;
  /** How far up from the bottom edge the window sits, in pixels. */
  readonly bottom?: number;
}

/** What the window's controls do. */
export interface PrivacyActs {
  readonly close: () => void;
  readonly answer: (a: ConsentAnswer) => void;
  readonly stop: () => void;
  readonly again: () => void;
}

/** Answers and the link-like buttons are 44px tall on a touch screen, and the
 *  ✕ takes a 44px tap through its `tap-reach` halo, so each is as easy to tap. */
function touch(): boolean {
  return globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
}

/** A button drawn as a link, in the window's text color so it reads in every
 *  color scheme. */
function linkStyle(): string {
  const tall = touch() ? "min-height:44px;display:inline-flex;align-items:center;" : "";
  return `${tall}background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer`;
}

/** The one-word Privacy link a site's text holds, such as in the recording
 *  question: a button drawn as a link that opens the Privacy window. On a
 *  touch screen its tap area reaches 44px without moving the line. */
export function privacyLink(open: (e: Event) => void, words = "Privacy"): TemplateResult {
  const reach = touch() ? "padding:12px 4px;margin:-12px -4px;" : "padding:0;margin:0;";
  const style = `${reach}background:none;border:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer`;
  return html`<button type="button" data-act="privacy" style=${style} @click=${open}>${words}</button>`;
}

function answerLine(view: PrivacyView): string {
  if (view.state === "browser") return PRIVACY_TEXT.browser;
  if (view.state === "stopped") return PRIVACY_TEXT.stopped;
  if (view.answer === "yes") return PRIVACY_TEXT.saidYes;
  return view.answer === "no" ? PRIVACY_TEXT.saidNo : "";
}

/** The window: the title bar, the text for its state and its controls. Open
 *  as a modal it sits at the bottom right; `open` is set only where the page
 *  has no `showModal`. */
export function privacyWindowTemplate(view: PrivacyView, acts: PrivacyActs, open = false): TemplateResult {
  const asking = view.state === "counted";
  const titleId = `${view.id}-title`;
  const link = linkStyle();
  const size = touch() ? "min-width:7em;min-height:44px" : "min-width:7em";
  const p = "margin:0 0 8px";
  return html`<dialog
    id=${view.id}
    class="win"
    aria-labelledby=${titleId}
    ?open=${open}
    @cancel=${(e: Event) => {
      e.preventDefault();
      acts.close();
    }}
    @close=${acts.close}
    @click=${(e: Event) => {
      if (e.target === e.currentTarget) acts.close();
    }}
    style="position:fixed;inset:auto 8px ${view.bottom ?? 8}px auto;margin:0;padding:0;width:min(440px, calc(100vw - 16px));max-width:none;max-height:calc(100dvh - 16px);overflow:auto;z-index:61;font-size:12.5px"
  >
    <div class="win-title">
      <span id=${titleId}>${asking ? PRIVACY_TEXT.askTitle : PRIVACY_TEXT.notCountedTitle}</span
      ><button type="button" class="btn xs tap-reach" aria-label="Close" data-act="close" @click=${acts.close}>✕</button>
    </div>
    <div style="padding:10px 12px 8px">
      ${
        asking
          ? html`<p style=${p}>${PRIVACY_TEXT.recorded(view.place ?? "in the game")}</p>
            <p style=${p}>${PRIVACY_TEXT.counted}</p>`
          : nothing
      }
      <p style=${answerLine(view) === "" ? "margin:0" : p}>
        <span role="status">${answerLine(view)}</span>${
          view.state === "stopped"
            ? html` <button type="button" data-act="again" style=${link} @click=${acts.again}>${PRIVACY_TEXT.again}</button>`
            : nothing
        }
      </p>
      ${
        asking
          ? html`<p style="${p};display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center">
              ${
                view.policyHref === undefined
                  ? nothing
                  : html`<a href=${view.policyHref} target="_blank" rel="noopener noreferrer" style=${link}
                    >${PRIVACY_TEXT.policy}<span class="visually-hidden"> (opens in a new tab)</span></a
                  >`
              }<button type="button" data-act="stop" style=${link} @click=${acts.stop}>${PRIVACY_TEXT.stop}</button>
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end">
              <button type="button" class="btn" style=${size} data-act="no" @click=${() => acts.answer("no")}>No thanks</button>
              <button type="button" class="btn" style=${size} data-act="yes" @click=${() => acts.answer("yes")}>OK</button>
            </div>`
          : nothing
      }
    </div>
  </dialog>`;
}

/** What the Privacy window needs from its site. */
export interface PrivacyWindowOptions {
  /** The window's element id, so a second open finds the first. */
  readonly id?: string;
  /** Where taps are recorded: "in the game" unless named. */
  readonly place?: string;
  /** The full policy; no link when left out. */
  readonly policyHref?: string;
  readonly bottom?: number;
  /** Runs after OK or No thanks is kept; the window is gone by then. */
  readonly onAnswer?: (answer: ConsentAnswer) => void;
  /** Runs after Don't count me is kept: stop everything on this page. */
  readonly onStop?: () => void;
  /** Runs after Count me again is kept; a fresh page counts again. Reloads
   *  the page when left out. */
  readonly onCountAgain?: () => void;
  /** Runs once the window is gone, however it closed. */
  readonly onClose?: () => void;
  /** The page's cookies; this page's own when left out. */
  readonly page?: CookiePage;
  /** Whether the browser asks sites not to track; read from it when left out. */
  readonly browserSaysNo?: boolean;
}

/** An open Privacy window. */
export interface PrivacyWindow {
  readonly dialog: HTMLDialogElement;
  /** Take the window down, as its ✕ does. */
  close(): void;
}

/** Open the Privacy window at the end of the page, or bring back the one
 *  already open. */
export function showPrivacyWindow(opts: PrivacyWindowOptions = {}, doc: Document = document): PrivacyWindow {
  const id = opts.id ?? PRIVACY_WINDOW_ID;
  const page = opts.page ?? liveCookiePage();
  const existing = doc.getElementById(id);
  if (existing instanceof HTMLDialogElement) {
    existing.focus();
    return { dialog: existing, close: () => existing.querySelector<HTMLElement>('[data-act="close"]')?.click() };
  }
  const opener = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  const read = (): PrivacyView => {
    const state = countingState(page, opts.browserSaysNo);
    return {
      id,
      state,
      answer: consentAnswer(page, state),
      place: opts.place,
      policyHref: opts.policyHref,
      bottom: opts.bottom,
    };
  };
  let fallback = false;
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    if (dialog.open) dialog.close();
    dialog.remove();
    if (opener?.isConnected) opener.focus();
    opts.onClose?.();
  };
  const acts: PrivacyActs = {
    close,
    answer: (a) => {
      setConsentAnswer(a, page);
      close();
      opts.onAnswer?.(a);
    },
    stop: () => {
      stopCounting(page);
      draw();
      dialog.querySelector<HTMLElement>('[data-act="again"]')?.focus();
      opts.onStop?.();
      // A recorder stopped in onStop may have written its ID once more.
      forgetRecordingCookies(page);
    },
    again: () => {
      countAgain(page);
      close();
      if (opts.onCountAgain) opts.onCountAgain();
      else globalThis.location?.reload();
    },
  };
  const drawn: Detached = renderDetached(doc, privacyWindowTemplate(read(), acts));
  const dialog = drawn.elements[0] as HTMLDialogElement;
  function draw(): void {
    drawn.update(privacyWindowTemplate(read(), acts, fallback));
  }
  doc.body.append(dialog);
  try {
    dialog.showModal();
  } catch {
    fallback = true;
    draw();
  }
  dialog.querySelector<HTMLElement>('[data-act="close"]')?.focus();
  return { dialog, close };
}

/** Whether the page's address asks for the Privacy window (`#privacy`). */
export function privacyAsked(hash: string = globalThis.location?.hash ?? ""): boolean {
  return hash === "#privacy";
}
