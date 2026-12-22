import { describe, expect, it, vi } from "vitest";
import { ANONYMOUS_ID, COUNTS_HOST, COUNTS_KEY, createCounts } from "./counts";

const NOW = new Date("2026-12-22T23:00:00.000Z");

function sender(environment = "production", extra: Record<string, unknown> = {}) {
  const send = vi.fn((_url: string, _body: string) => true);
  const counts = createCounts({ site: "docs", environment, send, now: () => NOW, ...extra });
  const sent = () => send.mock.calls.map(([url, body]) => ({ url, body: JSON.parse(body) }));
  return { counts, send, sent };
}

describe("createCounts", () => {
  it("sends one event to the capture address with the site, environment and privacy flags", () => {
    const { counts, sent } = sender();
    counts.capture("site_page_view", { page: "/start/" });
    expect(sent()).toEqual([
      {
        url: `${COUNTS_HOST}/i/v0/e/`,
        body: {
          api_key: COUNTS_KEY,
          event: "site_page_view",
          timestamp: NOW.toISOString(),
          properties: {
            page: "/start/",
            distinct_id: ANONYMOUS_ID,
            site: "docs",
            environment: "production",
            $process_person_profile: false,
            $geoip_disable: true,
          },
        },
      },
    ]);
  });

  it("lets no event property override the site, environment or privacy flags", () => {
    const { counts, sent } = sender();
    counts.capture("x", { site: "game", environment: "preview", $geoip_disable: false, $process_person_profile: true });
    expect(sent()[0]!.body.properties).toMatchObject({
      site: "docs",
      environment: "production",
      $geoip_disable: true,
      $process_person_profile: false,
    });
  });

  it("sends nothing outside production unless the caller lists the environment", () => {
    expect(sender("preview").sent()).toEqual([]);
    const quiet = sender("preview");
    quiet.counts.capture("x");
    expect(quiet.send).not.toHaveBeenCalled();
    const allowed = sender("preview", { sendFrom: ["production", "preview"] });
    allowed.counts.capture("x");
    expect(allowed.sent()[0]!.body.properties.environment).toBe("preview");
  });

  it("uses the caller's id, then the linked ids once linked, then the caller's again", () => {
    const { counts, sent } = sender("production", { anonymousId: () => "tab-1" });
    counts.capture("a");
    counts.link(() => ({ distinct_id: "visitor-9", $session_id: "rec-3" }));
    counts.capture("b");
    counts.link(null);
    counts.capture("c");
    const props = sent().map((s) => s.body.properties);
    expect(props[0]).toMatchObject({ distinct_id: "tab-1" });
    expect(props[0]).not.toHaveProperty("$session_id");
    expect(props[1]).toMatchObject({ distinct_id: "visitor-9", $session_id: "rec-3" });
    expect(props[2]).toMatchObject({ distinct_id: "tab-1" });
    expect(props[2]).not.toHaveProperty("$session_id");
  });

  it("falls back to the caller's id when the link has none, and never throws", () => {
    const { counts, sent } = sender("production", { anonymousId: () => "tab-1" });
    counts.link(() => null);
    counts.capture("a");
    expect(sent()[0]!.body.properties.distinct_id).toBe("tab-1");
    counts.link(() => {
      throw new Error("client gone");
    });
    expect(() => counts.capture("b")).not.toThrow();
  });

  it("posts as text/plain through sendBeacon by default", () => {
    const beacon = vi.fn((_url: string, _data: Blob) => true);
    vi.stubGlobal("navigator", { sendBeacon: beacon });
    try {
      createCounts({ site: "help", environment: "production" }).capture("x");
      expect(beacon).toHaveBeenCalledTimes(1);
      expect(beacon.mock.calls[0]![0]).toBe(`${COUNTS_HOST}/i/v0/e/`);
      expect(beacon.mock.calls[0]![1].type).toBe("text/plain");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("falls back to a keepalive fetch when the beacon is refused", () => {
    const fetch = vi.fn(async () => new Response(null));
    vi.stubGlobal("navigator", { sendBeacon: () => false });
    vi.stubGlobal("fetch", fetch);
    try {
      createCounts({ site: "help", environment: "production" }).capture("x");
      expect(fetch).toHaveBeenCalledWith(
        `${COUNTS_HOST}/i/v0/e/`,
        expect.objectContaining({ method: "POST", keepalive: true }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
