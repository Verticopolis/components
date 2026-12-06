/**
 * The Schedule dialog keeps its touch sizes on a phone. The game links the
 * package's stylesheet, and the dialog's template imports
 * styles/game/elevator-schedule.css again, which a bundler can put after it.
 * That late copy must not undo media-tablet-touch.css (34 px car chips). The
 * page is the package's own built stylesheets (lib/), served from a made-up
 * origin in that order, since the gallery loads only the dialog's own sheet.
 */
import { test, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";

const ORIGIN = "http://schedule.test";
const LIB = fileURLToPath(new URL("../lib", import.meta.url));

const PAGE = `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/styles/game/elevator-schedule.css"></head>
<body><dialog id="modal" open><div class="modal-box win">
  <div class="es-body"><div class="es-grid"><div class="es-grid-row">
    <span class="es-cell-floor">2</span>
    <span class="es-cell-cars"><button type="button" class="es-chip">1</button></span>
  </div></div></div>
</div></dialog></body></html>`;

test("a late copy of the dialog's sheet keeps the touch-size car chips", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "the touch sizes apply to a coarse pointer");
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    return path === "/" ? route.fulfill({ body: PAGE, contentType: "text/html" }) : route.fulfill({ path: LIB + path });
  });
  await page.goto(`${ORIGIN}/`);
  const chip = (await page.locator(".es-chip").boundingBox())!;
  expect(chip.width).toBeGreaterThanOrEqual(34);
  expect(chip.height).toBeGreaterThanOrEqual(34);
});
