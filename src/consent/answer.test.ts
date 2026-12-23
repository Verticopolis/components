import { describe, expect, it } from "vitest";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_S,
  consentAnswer,
  consentCookieDomain,
  privacyControlOn,
  setConsentAnswer,
  type CookiePage,
} from "./answer";

/** A page whose cookie reads return `jar` and whose writes are logged. */
function cookiePage(jar: string, hostname = "verticopolis.com"): CookiePage & { writes: string[] } {
  const writes: string[] = [];
  return {
    hostname,
    writes,
    get cookie() {
      return jar;
    },
    set cookie(value: string) {
      writes.push(value);
    },
  };
}

describe("consentAnswer", () => {
  it("reads yes and no from the vc-consent cookie among others", () => {
    expect(consentAnswer(cookiePage(`a=1; ${CONSENT_COOKIE}=yes; b=2`), false)).toBe("yes");
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=no`), false)).toBe("no");
  });

  it("reads Global Privacy Control as no, whatever the cookie says", () => {
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=yes`), true)).toBe("no");
    expect(consentAnswer(undefined, true)).toBe("no");
  });

  it("reads anything else, no page or a throwing page as no answer", () => {
    expect(consentAnswer(cookiePage(""), false)).toBeNull();
    expect(consentAnswer(cookiePage(`${CONSENT_COOKIE}=maybe`), false)).toBeNull();
    expect(consentAnswer(cookiePage(`x${CONSENT_COOKIE}=yes`), false)).toBeNull();
    expect(consentAnswer(undefined, false)).toBeNull();
    const blocked = {
      hostname: "verticopolis.com",
      get cookie(): string {
        throw new Error("SecurityError");
      },
    } as CookiePage;
    expect(consentAnswer(blocked, false)).toBeNull();
  });
});

describe("privacyControlOn", () => {
  it("is on only when the browser says true", () => {
    expect(privacyControlOn({ globalPrivacyControl: true })).toBe(true);
    expect(privacyControlOn({ globalPrivacyControl: false })).toBe(false);
    expect(privacyControlOn({})).toBe(false);
    expect(privacyControlOn(undefined)).toBe(false);
  });
});

describe("consentCookieDomain", () => {
  it("shares the answer across verticopolis.com and its subdomains", () => {
    expect(consentCookieDomain("verticopolis.com")).toBe("verticopolis.com");
    expect(consentCookieDomain("verticopolis.com.")).toBe("verticopolis.com");
    expect(consentCookieDomain("docs.verticopolis.com")).toBe("verticopolis.com");
  });

  it("keeps it on the host anywhere else", () => {
    expect(consentCookieDomain("my-branch.vercel.app")).toBeNull();
    expect(consentCookieDomain("localhost")).toBeNull();
    expect(consentCookieDomain("notverticopolis.com")).toBeNull();
  });
});

describe("setConsentAnswer", () => {
  it("writes a year-long cookie for every verticopolis.com site", () => {
    const page = cookiePage("", "docs.verticopolis.com");
    setConsentAnswer("yes", page);
    expect(page.writes).toEqual([
      `${CONSENT_COOKIE}=yes; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure`,
    ]);
  });

  it("writes a host-only cookie on a preview", () => {
    const page = cookiePage("", "my-branch.vercel.app");
    setConsentAnswer("no", page);
    expect(page.writes).toEqual([`${CONSENT_COOKIE}=no; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax`]);
  });

  it("does nothing without a page and swallows a page that refuses the write", () => {
    expect(() => setConsentAnswer("no", undefined)).not.toThrow();
    const refusing = {
      hostname: "verticopolis.com",
      get cookie() {
        return "";
      },
      set cookie(_value: string) {
        throw new Error("SecurityError");
      },
    };
    expect(() => setConsentAnswer("no", refusing)).not.toThrow();
  });
});
