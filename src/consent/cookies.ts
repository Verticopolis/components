/**
 * The cookies the visitor's privacy choices ride, shared by every
 * verticopolis.com site so one choice covers them all: the recording answer
 * (`vc-consent`) and Don't count me (`vc-dont-count`). Neither holds an id.
 * PostHog's own cookie, named `ph_` and then the project's key, holds the
 * recording ID after an OK; {@link forgetRecordingCookies} removes it.
 *
 * Cost: one cookie read or write per call; nothing runs on its own.
 */

/** The cookie the recording answer rides: `yes` or `no`. */
export const CONSENT_COOKIE = "vc-consent";

/** The cookie Don't count me rides: `yes` while the visitor is not counted. */
export const DONT_COUNT_COOKIE = "vc-dont-count";

/** How long either choice is kept: a year, in seconds. */
export const CONSENT_MAX_AGE_S = 31_536_000;

/** The start of the name of every cookie PostHog's recording client sets. */
export const RECORDING_COOKIE_PREFIX = "ph_";

/** The page's cookies and host, where the choices are read and written. */
export interface CookiePage {
  cookie: string;
  readonly hostname: string;
}

/** This page's cookies, or undefined where there is no page (a server). */
export function liveCookiePage(): CookiePage | undefined {
  if (typeof document === "undefined" || typeof location === "undefined") return undefined;
  return {
    get cookie() {
      return document.cookie;
    },
    set cookie(value: string) {
      document.cookie = value;
    },
    hostname: location.hostname,
  };
}

/** The cookie domain that shares a choice across verticopolis.com and its
 *  subdomains, or null on any other host (a Vercel preview, a local build),
 *  where the cookie stays on that host. */
export function consentCookieDomain(hostname: string): string | null {
  const host = hostname.replace(/\.$/, "");
  return host === "verticopolis.com" || host.endsWith(".verticopolis.com") ? "verticopolis.com" : null;
}

/** The names of the page's cookies, or none when cookies are blocked. */
function cookieNames(page: CookiePage | undefined): string[] {
  try {
    return (page?.cookie ?? "")
      .split(";")
      .map((part) => part.trim().split("=")[0])
      .filter((name) => name !== "");
  } catch {
    return [];
  }
}

/** The value of the cookie `name`, or null when it is missing or cookies are
 *  blocked. */
export function readCookie(page: CookiePage | undefined, name: string): string | null {
  try {
    const prefix = `${name}=`;
    const pair = page?.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix));
    return pair === undefined ? null : pair.slice(prefix.length);
  } catch {
    return null;
  }
}

/** Keep `name=value` for a year, shared across verticopolis.com where the
 *  page is one of its sites. Blocked cookies keep nothing. */
export function writeCookie(page: CookiePage | undefined, name: string, value: string): void {
  if (!page) return;
  try {
    const domain = consentCookieDomain(page.hostname);
    const shared = domain ? `; Domain=${domain}; Secure` : "";
    page.cookie = `${name}=${value}; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax${shared}`;
  } catch {
    /* cookies blocked: nothing is kept */
  }
}

/** Remove the cookie `name`, from the page's own host and from the shared
 *  domain, since either may hold it. */
export function deleteCookie(page: CookiePage | undefined, name: string): void {
  if (!page) return;
  try {
    const expired = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
    page.cookie = expired;
    const domain = consentCookieDomain(page.hostname);
    if (domain) page.cookie = `${expired}; Domain=${domain}; Secure`;
  } catch {
    /* cookies blocked: there is nothing to remove */
  }
}

/** Remove PostHog's recording cookies, which hold the recording ID. */
export function forgetRecordingCookies(page: CookiePage | undefined): void {
  for (const name of cookieNames(page)) {
    if (name.startsWith(RECORDING_COOKIE_PREFIX)) deleteCookie(page, name);
  }
}
