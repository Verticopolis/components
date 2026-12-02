/**
 * The boot cover on its frame page (gallery/bootCover.ts): the progress bar
 * and the loading line under it stay clear of the wordmark and its tagline on
 * every screen, from a phone held sideways to a large desktop.
 */
import { test, expect, type Page } from "@playwright/test";
import { openPage } from "./site";

const PAGE = "frames/boot-cover/";

const SCREENS = [
  ["a phone held sideways", { width: 760, height: 349 }],
  ["a large phone held sideways", { width: 915, height: 412 }],
  ["a small laptop", { width: 1280, height: 720 }],
  ["a desktop", { width: 1920, height: 1080 }],
] as const;

async function bottomOf(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).boundingBox();
  expect(box, selector).not.toBeNull();
  return box!.y + box!.height;
}

async function topOf(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).boundingBox();
  expect(box, selector).not.toBeNull();
  return box!.y;
}

for (const [name, size] of SCREENS) {
  test(`the bar sits under the tagline on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openPage(page, PAGE);
    const tagline = await bottomOf(page, ".boot-brand .splash-tag");
    const bar = await topOf(page, ".boot-bar");
    expect(bar).toBeGreaterThan(tagline);
    expect(await topOf(page, ".boot-loading")).toBeGreaterThan(await bottomOf(page, ".boot-bar"));
  });
}
