/**
 * Whether a visitor is counted at all. Three things turn every count, error
 * report, speed measure and recording off on every Verticopolis site: Global
 * Privacy Control, Do Not Track, and Don't count me in the Privacy window,
 * kept in the shared `vc-dont-count` cookie. A browser's own signal wins over
 * the cookie, since the visitor can't turn it back on from the window.
 *
 * Cost: a cookie read and two property reads per call; nothing runs on its own.
 */
import {
  CONSENT_COOKIE,
  DONT_COUNT_COOKIE,
  deleteCookie,
  forgetRecordingCookies,
  liveCookiePage,
  readCookie,
  writeCookie,
  type CookiePage,
} from "./cookies";

/** Why a visitor is or isn't counted: `counted`; `stopped` after Don't count
 *  me; `browser` when the browser asks sites not to track. */
export type CountingState = "counted" | "stopped" | "browser";

/** The browser's privacy settings, as `navigator` and `window` carry them. */
interface PrivacySignals {
  readonly globalPrivacyControl?: unknown;
  readonly doNotTrack?: unknown;
  readonly msDoNotTrack?: unknown;
}

/** Whether the browser sends Global Privacy Control. */
export function privacyControlOn(nav: unknown = globalThis.navigator): boolean {
  return (nav as PrivacySignals | undefined)?.globalPrivacyControl === true;
}

/** Whether the browser sends Do Not Track. Older browsers said so on
 *  `window`, or as `yes`. */
export function doNotTrackOn(nav: unknown = globalThis.navigator, win: unknown = globalThis): boolean {
  const said = (value: unknown) => value === "1" || value === "yes";
  const n = nav as PrivacySignals | undefined;
  return said(n?.doNotTrack) || said(n?.msDoNotTrack) || said((win as PrivacySignals | undefined)?.doNotTrack);
}

/** Whether the browser asks sites not to track: Global Privacy Control or Do
 *  Not Track. */
export function browserAsksNotToTrack(nav: unknown = globalThis.navigator, win: unknown = globalThis): boolean {
  return privacyControlOn(nav) || doNotTrackOn(nav, win);
}

/** Whether the visitor chose Don't count me on any Verticopolis site. */
export function dontCountChosen(page: CookiePage | undefined = liveCookiePage()): boolean {
  return readCookie(page, DONT_COUNT_COOKIE) === "yes";
}

/** Whether, and why not, the visitor is counted. */
export function countingState(
  page: CookiePage | undefined = liveCookiePage(),
  browserSaysNo: boolean = browserAsksNotToTrack(),
): CountingState {
  if (browserSaysNo) return "browser";
  return dontCountChosen(page) ? "stopped" : "counted";
}

/** Whether anything may be sent about this visit. */
export function mayCount(
  page: CookiePage | undefined = liveCookiePage(),
  browserSaysNo: boolean = browserAsksNotToTrack(),
): boolean {
  return countingState(page, browserSaysNo) === "counted";
}

/** Don't count me: keep the choice for a year on every Verticopolis site,
 *  forget the recording answer so Count me again asks it afresh, and remove
 *  the recording ID. The caller stops what is running on this page. */
export function stopCounting(page: CookiePage | undefined = liveCookiePage()): void {
  writeCookie(page, DONT_COUNT_COOKIE, "yes");
  deleteCookie(page, CONSENT_COOKIE);
  forgetRecordingCookies(page);
}

/** Count me again: forget Don't count me. Counting starts on a fresh page. */
export function countAgain(page: CookiePage | undefined = liveCookiePage()): void {
  deleteCookie(page, DONT_COUNT_COOKIE);
}
