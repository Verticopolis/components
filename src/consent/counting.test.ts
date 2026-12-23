import { describe, expect, it } from "vitest";
import {
  browserAsksNotToTrack,
  countAgain,
  countingState,
  doNotTrackOn,
  dontCountChosen,
  mayCount,
  privacyControlOn,
  stopCounting,
} from "./counting";
import { CONSENT_MAX_AGE_S } from "./cookies";
import { cookiePage } from "../tests/consentPages";

describe("the browser's own signals", () => {
  it("reads Global Privacy Control only when the browser says true", () => {
    expect(privacyControlOn({ globalPrivacyControl: true })).toBe(true);
    expect(privacyControlOn({ globalPrivacyControl: false })).toBe(false);
    expect(privacyControlOn({})).toBe(false);
    expect(privacyControlOn(undefined)).toBe(false);
  });

  it("reads Do Not Track wherever a browser put it", () => {
    expect(doNotTrackOn({ doNotTrack: "1" }, {})).toBe(true);
    expect(doNotTrackOn({ doNotTrack: "yes" }, {})).toBe(true);
    expect(doNotTrackOn({ msDoNotTrack: "1" }, {})).toBe(true);
    expect(doNotTrackOn({}, { doNotTrack: "1" })).toBe(true);
    expect(doNotTrackOn({ doNotTrack: "0" }, {})).toBe(false);
    expect(doNotTrackOn({ doNotTrack: "unspecified" }, {})).toBe(false);
    expect(doNotTrackOn({ doNotTrack: null }, {})).toBe(false);
    expect(doNotTrackOn(undefined, undefined)).toBe(false);
  });

  it("asks not to track under either one", () => {
    expect(browserAsksNotToTrack({ globalPrivacyControl: true }, {})).toBe(true);
    expect(browserAsksNotToTrack({ doNotTrack: "1" }, {})).toBe(true);
    expect(browserAsksNotToTrack({}, {})).toBe(false);
  });
});

describe("countingState", () => {
  it("counts a visitor who chose nothing", () => {
    expect(countingState(cookiePage(""), false)).toBe("counted");
    expect(mayCount(cookiePage(""), false)).toBe(true);
  });

  it("stops after Don't count me, on any Verticopolis site", () => {
    const page = cookiePage("vc-dont-count=yes");
    expect(dontCountChosen(page)).toBe(true);
    expect(countingState(page, false)).toBe("stopped");
    expect(mayCount(page, false)).toBe(false);
  });

  it("puts the browser's signal first, whatever the cookie says", () => {
    expect(countingState(cookiePage("vc-dont-count=yes"), true)).toBe("browser");
    expect(countingState(cookiePage(""), true)).toBe("browser");
    expect(mayCount(cookiePage(""), true)).toBe(false);
  });

  it("reads any other value as no choice", () => {
    expect(countingState(cookiePage("vc-dont-count=no"), false)).toBe("counted");
    expect(countingState(undefined, false)).toBe("counted");
  });
});

describe("stopCounting and countAgain", () => {
  it("keeps Don't count me for a year, forgets the answer and removes the recording ID", () => {
    const page = cookiePage("vc-consent=yes; ph_phc_abc_posthog=x", "verticopolis.com");
    stopCounting(page);
    expect(page.writes).toEqual([
      `vc-dont-count=yes; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure`,
      "vc-consent=; Max-Age=0; Path=/; SameSite=Lax",
      "vc-consent=; Max-Age=0; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure",
      "ph_phc_abc_posthog=; Max-Age=0; Path=/; SameSite=Lax",
      "ph_phc_abc_posthog=; Max-Age=0; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure",
    ]);
  });

  it("forgets Don't count me on Count me again", () => {
    const page = cookiePage("vc-dont-count=yes", "localhost");
    countAgain(page);
    expect(page.writes).toEqual(["vc-dont-count=; Max-Age=0; Path=/; SameSite=Lax"]);
  });
});
