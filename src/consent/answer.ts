/**
 * The visitor's answer to the recording question ("Can we use cookies and
 * record your visit?" on every Verticopolis site): one word in its own
 * cookie, `yes` or `no`, shared by every verticopolis.com site so one answer
 * covers them all. It holds no id.
 *
 * Cost: one cookie read or write per call; nothing runs on its own.
 */
import {
  CONSENT_COOKIE,
  forgetRecordingCookies,
  liveCookiePage,
  readCookie,
  writeCookie,
  type CookiePage,
} from "./cookies";
import { countingState, type CountingState } from "./counting";

/** What the visitor said: `yes` to the cookies and recordings, `no` to them. */
export type ConsentAnswer = "yes" | "no";

/** The kept answer, or null when the visitor has not answered (or cookies are
 *  blocked, which reads as no answer). A visitor who isn't counted (Don't
 *  count me, Global Privacy Control or Do Not Track) reads as `no`, so they
 *  are never asked and never recorded. */
export function consentAnswer(
  page: CookiePage | undefined = liveCookiePage(),
  counting: CountingState = countingState(page),
): ConsentAnswer | null {
  if (counting !== "counted") return "no";
  const value = readCookie(page, CONSENT_COOKIE);
  return value === "yes" || value === "no" ? value : null;
}

/** Keep the answer for a year. No thanks also removes the recording ID.
 *  Blocked cookies keep it for this page only, through the caller's own
 *  state. */
export function setConsentAnswer(answer: ConsentAnswer, page: CookiePage | undefined = liveCookiePage()): void {
  writeCookie(page, CONSENT_COOKIE, answer);
  if (answer === "no") forgetRecordingCookies(page);
}
