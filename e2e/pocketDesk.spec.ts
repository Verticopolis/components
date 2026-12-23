/**
 * Screenshot and behavior tests over the pocket desk (windows/desk/deskPocket
 * with styles/game/desk-pocket.css), on the gallery page that shows it in a
 * phone-shaped frame, and on the frame page held sideways.
 */
import { test, expect, type Page } from "@playwright/test";
import { SCHEMES, pickScheme } from "./site";

const PAGE = "/desktop/pocket-desk/";
const FRAME = "/frames/pocket-desk/";

/** Open the gallery page and wait for the pocket desk in its frame. */
async function openPage(page: Page) {
  await page.goto(PAGE);
  const frame = page.frameLocator('[data-frame="pocket-desk"]');
  await expect(frame.locator("#stat-pop")).toHaveText("2,418");
  await expect(frame.locator(".pal-tab").first()).toBeVisible();
  return frame;
}

for (const scheme of SCHEMES) {
  test(`the pocket desk on an upright phone, ${scheme.label} scheme`, async ({ page }) => {
    const frame = await openPage(page);
    await pickScheme(page, scheme);
    if (scheme.value) await expect(frame.locator("html")).toHaveAttribute("data-scheme", scheme.value);
    else await expect(frame.locator("html")).not.toHaveAttribute("data-scheme", /./);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-frame="pocket-desk"]')).toHaveScreenshot(`${scheme.slug}-pocket-desk.png`);
  });
}

test("the pocket desk held sideways puts Tools at the left of the tower", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one screen covers the sideways layout");
  await page.setViewportSize({ width: 720, height: 360 });
  await page.goto(FRAME);
  await expect(page.locator("#stat-pop")).toHaveText("2,418");
  const tools = await page.locator("#palette").boundingBox();
  const stage = await page.locator("#stage").boundingBox();
  expect(tools!.x + tools!.width).toBeLessThanOrEqual(stage!.x + 1);
  await expect(page).toHaveScreenshot("pocket-desk-sideways.png");
});

test("the tower fills the desk, and the Bulletin opens across its top from the Window menu and closes", async ({
  page,
}) => {
  const frame = await openPage(page);
  const desk = await frame.locator("#desk").boundingBox();
  const tower = await frame.locator("#desk-win-tower").boundingBox();
  expect(tower).toEqual(desk);
  await expect(frame.locator("#desk-win-tower .desk-btn-min")).toBeHidden();

  await frame.getByRole("button", { name: "Window" }).click();
  await frame.getByRole("menuitem", { name: "Bulletin" }).click();
  const bulletin = frame.locator("#bulletin-win");
  await expect(bulletin).toBeVisible();
  // Read both boxes together: the clicks may have scrolled the page.
  const [box, deskBox] = [await bulletin.boundingBox(), await frame.locator("#desk").boundingBox()];
  // Full width across the top of the desk, at most a third of its height, so the tower shows below.
  expect({ x: box!.x, y: box!.y, width: box!.width }).toEqual({ x: deskBox!.x, y: deskBox!.y, width: deskBox!.width });
  expect(box!.height).toBeLessThanOrEqual(deskBox!.height / 3 + 1);
  await expect(frame.locator(".desk-task", { hasText: "Bulletin" })).toBeVisible();

  await frame.getByRole("button", { name: "Close Bulletin" }).click();
  await expect(bulletin).toBeHidden();
});

test("a category tab shows its tools, and a press picks one", async ({ page }) => {
  const frame = await openPage(page);
  await frame.getByRole("tab", { name: /Transport/ }).click();
  const stairs = frame.locator('.pal-item[data-kind="stairs"]');
  await expect(stairs).toBeVisible();
  await stairs.click();
  await expect(stairs).toHaveClass(/active/);
});

test.describe("a newer version waiting on the pocket desk", () => {
  test.skip(({ isMobile }) => !isMobile, "the phone project shows the pocket desk on a touch screen");

  for (const [name, width, height] of [
    ["pocket-desk-update.png", 390, 844],
    ["pocket-desk-update-320.png", 320, 568],
    ["pocket-desk-update-sideways.png", 844, 390],
  ] as const) {
    test(`Update waits in the tray beside the clock, ${width} px wide`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`${FRAME}?update`);
      await expect(page.locator("#stat-pop")).toHaveText("2,418");
      const update = page.locator(".desk-tray-update");
      await expect(update).toBeVisible();
      await expect(update).toHaveText("Update");
      // The Information bar keeps its one row of speed buttons.
      await expect(page.locator("#btn-update")).toBeHidden();
      // The tower's task keeps its whole name.
      const task = page.locator(".desk-task", { hasText: "Sample Tower" });
      expect(await task.locator("span").evaluate((s) => s.scrollWidth <= s.clientWidth)).toBe(true);
      // On the narrowest phone the clock steps aside for Update.
      await expect(page.locator(".desk-tray-clock")).toBeVisible({ visible: width >= 390 });
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(name);
    });
  }
});

test("without a tray Update the Information bar keeps its own", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "the phone project shows the pocket desk on a touch screen");
  await page.goto(`${FRAME}?update&no-tray`);
  await expect(page.locator("#stat-pop")).toHaveText("2,418");
  await expect(page.locator(".desk-tray-update")).toHaveCount(0);
  await expect(page.locator("#btn-update")).toBeVisible();
});

test("a finger on a window's title-bar button presses that button, never its neighbor or one from above the bar", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "the tap halo is a touch screen's");
  await page.goto(FRAME);
  await expect(page.locator("#stat-pop")).toHaveText("2,418");
  await page.getByRole("button", { name: "Window" }).click();
  await page.getByRole("menuitem", { name: "Bulletin" }).click();
  await expect(page.locator("#bulletin-win")).toBeVisible();
  const hits = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll<HTMLElement>(".desk-win > .win-title > button")].filter(
      (b) => b.getClientRects().length > 0,
    );
    const at = (x: number, y: number) => document.elementFromPoint(x, y)?.closest("button") ?? null;
    return buttons.map((b) => {
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2;
      return {
        label: b.getAttribute("aria-label") ?? b.textContent,
        center: at(x, r.top + r.height / 2) === b,
        topEdge: at(x, r.top + 2) === b,
        // 20px above the bar is the menu or the desk, never this button.
        above: at(x, r.top - 20) !== b,
      };
    });
  });
  expect(hits.length).toBeGreaterThan(0);
  for (const hit of hits) expect(hit, String(hit.label)).toEqual({ ...hit, center: true, topEdge: true, above: true });
});
