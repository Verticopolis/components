/**
 * Screenshot and behavior tests over the gallery's docs sites page: the
 * package's TitleScreen.astro on its own page in a frame, and the package's
 * TitleBar.astro, which is this site's own header.
 */
import { test, expect, type Page } from "@playwright/test";
import { previewHead } from "../site/head.mjs";

/** The page has no demos to wait for, only its fonts. */
async function openPage(page: Page): Promise<void> {
  await page.goto("/docs-sites/");
  await page.evaluate(() => document.fonts.ready);
}

test("the title screen, as a docs site's front page", async ({ page }) => {
  await openPage(page);
  const frame = page.frameLocator('[data-frame="title-screen"]');
  await expect(frame.getByRole("heading", { level: 1, name: "Verticopolis components" })).toBeVisible();
  await expect(frame.locator(".ts-word .tm")).toHaveText("™");
  await expect(frame.getByRole("link", { name: "Play the Game" })).toHaveAttribute("data-game-link", "");
  await expect(frame.getByRole("link", { name: "Browse the Gallery" })).toHaveClass("ts-btn primary");
  await expect(page.locator('[data-frame="title-screen"]')).toHaveScreenshot("docs-site-title-screen.png");
});

test("the title bar names the site and links the game and GitHub", async ({ page }) => {
  await openPage(page);
  const bar = page.locator(".vc-bar");
  await expect(bar.locator(".vc-bar-title")).toHaveAttribute("href", /\/$/);
  await expect(bar.getByRole("link", { name: "Play the game" })).toHaveAttribute("data-game-link", "");
  await expect(bar.locator(".vc-bar-github")).toHaveAttribute(
    "href",
    "https://github.com/gumlark/verticopolis-components",
  );
});

test("the site links name every Verticopolis site and mark this one", async ({ page }) => {
  await openPage(page);
  const row = page.getByRole("navigation", { name: "Verticopolis sites" });
  const links = row.getByRole("link");
  await expect(links).toHaveText(["Play", "Help", "Docs", "Components", "Gumlark"]);
  await expect(row.getByRole("link", { name: "Play" })).toHaveAttribute("data-game-link", "");
  await expect(row.getByRole("link", { name: "Gumlark" })).toHaveAttribute("href", "https://gumlark.com/");
  await expect(row.getByRole("link", { name: "Components" })).toHaveAttribute("aria-current", "true");
  await expect(row.locator("a[rel], a[href*='utm_']")).toHaveCount(0);
  await expect(row).toHaveScreenshot("docs-site-links.png");
});

test("every page names the site, the studio and the game for search engines", async ({ page, request }) => {
  await openPage(page);
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "");
  expect(data["@graph"]).toEqual([
    expect.objectContaining({
      "@type": "WebSite",
      "@id": "https://components.verticopolis.com/#site",
      publisher: { "@id": "https://gumlark.com/#studio" },
      about: { "@id": "https://verticopolis.com/#game" },
    }),
    expect.objectContaining({ "@type": "Organization", "@id": "https://gumlark.com/#studio" }),
    expect.objectContaining({ "@type": "VideoGame", "@id": "https://verticopolis.com/#game" }),
  ]);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://components.verticopolis.com/share-card.png",
  );
  expect((await request.get("/share-card.png")).headers()["content-type"]).toBe("image/png");
  // The live site is the one to list; only a preview says noindex.
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap: https://components.verticopolis.com/sitemap-index.xml");
});

test("a pull request's preview asks search engines not to list it", () => {
  expect(previewHead("/pr-preview/pr-7/")).toEqual([{ tag: "meta", attrs: { name: "robots", content: "noindex" } }]);
  expect(previewHead("/")).toEqual([]);
});

test("on a page with a title screen the site links take its light premise color", async ({ page }) => {
  await openPage(page);
  const help = page.getByRole("navigation", { name: "Verticopolis sites" }).getByRole("link", { name: "Help" });
  const before = await help.evaluate((a) => getComputedStyle(a).color);
  // Starlight marks a page with a hero (the title screen) this way.
  await page.evaluate(() => document.documentElement.setAttribute("data-has-hero", ""));
  const premise = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--splash-premise").trim(),
  );
  const after = await help.evaluate((a) => getComputedStyle(a).color);
  expect(premise).not.toBe("");
  expect(after).not.toBe(before);
  expect(after).toBe(
    await page.evaluate((c) => {
      const probe = document.createElement("span");
      probe.style.color = c;
      document.body.append(probe);
      const rgb = getComputedStyle(probe).color;
      probe.remove();
      return rgb;
    }, premise),
  );
});
