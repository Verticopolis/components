/**
 * The visitor's answer to the analytics question ("Can we record how you
 * play?" in the game, the same question on the help, docs and components
 * sites): one word in its own cookie, `yes` or `no`, shared by every
 * verticopolis.com site so one answer covers them all. It holds no id.
 *
 * Cost: one cookie read or write per call; nothing runs on its own.
 */

/** What the visitor said: `yes` to the cookie and recordings, `no` to them. */
export type ConsentAnswer = "yes" | "no";

/** The cookie the answer rides. */
export const CONSENT_COOKIE = "vc-consent";

/** How long the answer is kept: a year, in seconds. */
export const CONSENT_MAX_AGE_S = 31_536_000;

/** The page's cookies and host, where the answer is read and written. */
export interface CookiePage {
  cookie: string;
  readonly hostname: string;
}

function livePage(): CookiePage | undefined {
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

/** Whether the browser sends Global Privacy Control, read as No thanks. */
export function privacyControlOn(nav: unknown = globalThis.navigator): boolean {
  return (nav as { globalPrivacyControl?: unknown } | undefined)?.globalPrivacyControl === true;
}

/** The cookie domain that shares the answer across verticopolis.com and its
 *  subdomains, or null on any other host (a Vercel preview, a local build),
 *  where the cookie stays on that host. */
export function consentCookieDomain(hostname: string): string | null {
  const host = hostname.replace(/\.$/, "");
  return host === "verticopolis.com" || host.endsWith(".verticopolis.com") ? "verticopolis.com" : null;
}

/** The kept answer, or null when the visitor has not answered (or cookies are
 *  blocked, which reads as no answer). Global Privacy Control reads as `no`
 *  whatever the cookie says. */
export function consentAnswer(
  page: CookiePage | undefined = livePage(),
  gpc: boolean = privacyControlOn(),
): ConsentAnswer | null {
  if (gpc) return "no";
  try {
    const prefix = `${CONSENT_COOKIE}=`;
    const pair = page?.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix));
    const value = pair?.slice(prefix.length);
    return value === "yes" || value === "no" ? value : null;
  } catch {
    return null;
  }
}

/** Keep the answer for a year. Blocked cookies keep it for this page only,
 *  through the caller's own state. */
export function setConsentAnswer(answer: ConsentAnswer, page: CookiePage | undefined = livePage()): void {
  if (!page) return;
  try {
    const domain = consentCookieDomain(page.hostname);
    const shared = domain ? `; Domain=${domain}; Secure` : "";
    page.cookie = `${CONSENT_COOKIE}=${answer}; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax${shared}`;
  } catch {
    /* cookies blocked: the answer lasts this page only */
  }
}
