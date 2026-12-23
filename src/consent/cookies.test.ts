import { describe, expect, it } from "vitest";
import {
  CONSENT_MAX_AGE_S,
  consentCookieDomain,
  deleteCookie,
  forgetRecordingCookies,
  readCookie,
  writeCookie,
} from "./cookies";
import { blockedPage, cookiePage } from "../tests/consentPages";

describe("consentCookieDomain", () => {
  it("shares a choice across verticopolis.com and its subdomains", () => {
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

describe("readCookie", () => {
  it("reads one cookie's value among others, and nothing for a near name", () => {
    expect(readCookie(cookiePage("a=1; vc-x=yes; b=2"), "vc-x")).toBe("yes");
    expect(readCookie(cookiePage("xvc-x=yes"), "vc-x")).toBeNull();
    expect(readCookie(cookiePage(""), "vc-x")).toBeNull();
  });

  it("reads blocked cookies and no page as missing", () => {
    expect(readCookie(blockedPage(), "vc-x")).toBeNull();
    expect(readCookie(undefined, "vc-x")).toBeNull();
  });
});

describe("writeCookie", () => {
  it("keeps a year-long cookie shared by every verticopolis.com site", () => {
    const page = cookiePage("", "help.verticopolis.com");
    writeCookie(page, "vc-x", "yes");
    expect(page.writes).toEqual([
      `vc-x=yes; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure`,
    ]);
  });

  it("keeps a host-only cookie on a preview, and swallows blocked cookies", () => {
    const page = cookiePage("", "my-branch.vercel.app");
    writeCookie(page, "vc-x", "no");
    expect(page.writes).toEqual([`vc-x=no; Max-Age=${CONSENT_MAX_AGE_S}; Path=/; SameSite=Lax`]);
    expect(() => writeCookie(blockedPage(), "vc-x", "no")).not.toThrow();
    expect(() => writeCookie(undefined, "vc-x", "no")).not.toThrow();
  });
});

describe("deleteCookie", () => {
  it("removes the cookie from the host and from the shared domain", () => {
    const page = cookiePage("vc-x=yes", "verticopolis.com");
    deleteCookie(page, "vc-x");
    expect(page.writes).toEqual([
      "vc-x=; Max-Age=0; Path=/; SameSite=Lax",
      "vc-x=; Max-Age=0; Path=/; SameSite=Lax; Domain=verticopolis.com; Secure",
    ]);
  });

  it("removes it from the host alone on a preview, and swallows blocked cookies", () => {
    const page = cookiePage("vc-x=yes", "my-branch.vercel.app");
    deleteCookie(page, "vc-x");
    expect(page.writes).toEqual(["vc-x=; Max-Age=0; Path=/; SameSite=Lax"]);
    expect(() => deleteCookie(blockedPage(), "vc-x")).not.toThrow();
  });
});

describe("forgetRecordingCookies", () => {
  it("removes every ph_ cookie and leaves the rest", () => {
    const page = cookiePage("vc-consent=yes; ph_phc_abc_posthog=%7B%7D; ph_other=1; vc_scheme=skyline", "localhost");
    forgetRecordingCookies(page);
    expect(page.writes).toEqual([
      "ph_phc_abc_posthog=; Max-Age=0; Path=/; SameSite=Lax",
      "ph_other=; Max-Age=0; Path=/; SameSite=Lax",
    ]);
  });

  it("does nothing when cookies are blocked or there is no page", () => {
    expect(() => forgetRecordingCookies(blockedPage())).not.toThrow();
    expect(() => forgetRecordingCookies(undefined)).not.toThrow();
  });
});
