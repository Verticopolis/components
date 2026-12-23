import { describe, expect, it } from "vitest";
import { consentAnswer, setConsentAnswer } from "./answer";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_S } from "./cookies";
import { blockedPage, cookiePage } from "../tests/consentPages";

describe("consentAnswer", () => {
  it("reads yes and no from the vc-consent cookie among others", () => {
    expect(consentAnswer(cookiePage(`a=1; ${CONSENT_COOKIE}=yes; b=2`), "counted")).toBe("yes");
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=no`), "counted")).toBe("no");
  });

  it("reads a visitor who isn't counted as no, whatever the cookie says", () => {
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=yes`), "browser")).toBe("no");
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=yes`), "stopped")).toBe("no");
    expect(consentAnswer(undefined, "browser")).toBe("no");
  });

  it("reads Don't count me from the page's own cookie when the caller names no state", () => {
    expect(consentAnswer(cookiePage(`vc-dont-count=yes; ${CONSENT_COOKIE}=yes`))).toBe("no");
  });

  it("reads anything else, no page or blocked cookies as no answer", () => {
    expect(consentAnswer(cookiePage(""), "counted")).toBeNull();
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=maybe`), "counted")).toBeNull();
    expect(consentAnswer(cookiePage(`x${CONSENT_COOKIE}=yes`), "counted")).toBeNull();
    expect(consentAnswer(undefined, "counted")).toBeNull();
    expect(consentAnswer(blockedPage(), "counted")).toBeNull();
  });
});

describe("setConsentAnswer", () => {
  it("keeps OK for a year on every verticopolis.com site", () => {
    const page = cookiePage("", "docs.verticopolis.com");
    setConsentAnswer("yes", page);
    expect(page.writes).toEqual([
      `${CONSENT_COOKIE}=yes; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure`,
    ]);
  });

  it("removes the recording ID on No thanks", () => {
    const page = cookiePage("ph_phc_abc_posthog=x", "my-branch.vercel.app");
    setConsentAnswer("no", page);
    expect(page.writes).toEqual([
      `${CONSENT_COOKIE}=no; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax`,
      "ph_phc_abc_posthog=; Max-Age=0; Path=/; SameSite=Lax",
    ]);
  });

  it("does nothing without a page and swallows blocked cookies", () => {
    expect(() => setConsentAnswer("no", undefined)).not.toThrow();
    expect(() => setConsentAnswer("no", blockedPage())).not.toThrow();
  });
});
