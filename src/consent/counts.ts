/**
 * Cookieless counts for every Verticopolis site: one small JSON event per
 * call, sent through the studio's analytics address (`e.gumlark.com`) to
 * PostHog. Each event says which site and environment sent it, asks PostHog
 * for no person profile and no location lookup, and carries no cookie. When
 * the visitor has said yes, `link` hands over the recording client's ids so
 * one visitor's counts line up across the sites.
 *
 * Counts do not follow the recording answer: they are anonymous and set no
 * cookie, whatever the visitor answered. Nothing is sent at all for a visitor
 * who isn't counted (Don't count me, Global Privacy Control or Do Not Track,
 * `counting.ts`), and the caller's own `may` can stop them too; every
 * `capture` checks both first.
 * PostHog sees the sender's IP address, as with any request; the project is
 * set to discard it.
 *
 * Cost: one beacon per `capture`, nothing between calls.
 */
import { mayCount } from "./counting";

/** The studio's shared analytics address, PostHog's managed reverse proxy. */
export const COUNTS_HOST = "https://e.gumlark.com";

/** The Verticopolis PostHog project's public key. It can only send events. */
export const COUNTS_KEY = "phc_oqcJHzUsZBTaXpHkyhuFXFe28T3CJiKc8izPzZTFfUT3";

/** How many counts one page sends in a minute when the caller names no cap. */
export const COUNTS_PER_MINUTE = 120;

/** The id every count carries before the visitor says yes, when the caller
 *  names none: counts, never a visitor. */
export const ANONYMOUS_ID = "anon";

/** The ids a recording client lends the counts after a yes. */
export interface LinkedIds {
  readonly distinct_id?: string;
  readonly $session_id?: string;
}

/** What one counts sender needs. */
export interface CountsOptions {
  /** The site's label, such as `help`, `docs` or `components`. */
  readonly site: string;
  /** Where the page runs, stamped on every event. */
  readonly environment: string;
  /** The environments that send; only `production` when left out. */
  readonly sendFrom?: readonly string[];
  /** Whether to send at all, checked on every count after the visitor's own
   *  choice; always yes if left out. */
  readonly may?: () => boolean;
  /** Whether the visitor is counted; `mayCount` on this page if left out. */
  readonly counted?: () => boolean;
  /** The most counts sent in one minute; later ones that minute are dropped. */
  readonly perMinute?: number;
  /** The id counts carry with no link, such as a per-tab id; `anon` if none. */
  readonly anonymousId?: () => string;
  /** Sends a body; returns false when it could not be queued. */
  readonly send?: (url: string, body: string) => boolean;
  /** The clock, for the event's time. */
  readonly now?: () => Date;
}

/** A counts sender. */
export interface Counts {
  /** Send one event. Never throws. */
  capture(event: string, props?: Readonly<Record<string, unknown>>): void;
  /** Lend the recording client's ids to every later count, or stop. */
  link(ids: (() => LinkedIds | null) | null): void;
}

function beacon(url: string, body: string): boolean {
  try {
    const nav = globalThis.navigator;
    // text/plain keeps the request simple, so the browser sends no preflight.
    if (nav?.sendBeacon?.(url, new Blob([body], { type: "text/plain" }))) return true;
    void globalThis
      .fetch?.(url, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } })
      ?.catch(() => undefined);
    return typeof globalThis.fetch === "function";
  } catch {
    return false;
  }
}

/** Make a counts sender for one site. */
export function createCounts(opts: CountsOptions): Counts {
  const send = opts.send ?? beacon;
  const now = opts.now ?? (() => new Date());
  const cap = opts.perMinute ?? COUNTS_PER_MINUTE;
  let linked: (() => LinkedIds | null) | null = null;
  let minuteStart = Number.NEGATIVE_INFINITY;
  let sentThisMinute = 0;
  /** True while this minute's budget has room, counting the one about to go. */
  function withinCap(at: number): boolean {
    if (at - minuteStart >= 60_000) {
      minuteStart = at;
      sentThisMinute = 0;
    }
    if (sentThisMinute >= cap) return false;
    sentThisMinute += 1;
    return true;
  }
  return {
    capture(event, props = {}) {
      if (!(opts.sendFrom ?? ["production"]).includes(opts.environment)) return;
      try {
        if (!(opts.counted ?? mayCount)()) return;
        if (opts.may && !opts.may()) return;
        const at = now();
        if (!withinCap(at.getTime())) return;
        const ids = linked?.() ?? null;
        const body = JSON.stringify({
          api_key: COUNTS_KEY,
          event,
          timestamp: at.toISOString(),
          properties: {
            ...props,
            distinct_id: opts.anonymousId?.() || ANONYMOUS_ID,
            ...ids,
            site: opts.site,
            environment: opts.environment,
            $process_person_profile: false,
            $geoip_disable: true,
          },
        });
        send(`${COUNTS_HOST}/i/v0/e/`, body);
      } catch {
        /* a count is never worth an error */
      }
    },
    link(ids) {
      linked = ids;
    },
  };
}
