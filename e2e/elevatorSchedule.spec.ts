/**
 * Screenshot and behavior tests over the gallery's Elevator schedule page
 * (gallery/elevatorSchedule.ts): the Modern sample opens, takes a stop and a
 * preset, and asks before it discards them; the Classic express sample shows
 * the game's words for its stops and no Modern helpers.
 */
import { test, expect } from "@playwright/test";
import { openPage } from "./site";

const PAGE = "controls/elevator-schedule/";

test("the elevator Schedule dialog opens, toggles a stop and asks before discarding", async ({ page }) => {
  await openPage(page, PAGE);
  await page.getByRole("button", { name: "A Modern elevator…" }).click();
  const box = page.getByRole("dialog", { name: "Schedule: Standard Elevator (floors 1-12)" });
  await expect(box).toBeVisible();
  await expect(box.getByRole("checkbox", { name: "Serve floor 7" })).not.toBeChecked();
  await expect(box.locator(".modal-box")).toHaveScreenshot("elevator-schedule.png");
  await box.getByRole("checkbox", { name: "Serve floor 7" }).check();
  await expect(box.getByRole("checkbox", { name: "Serve floor 7" })).toBeChecked();
  await box.getByRole("button", { name: "Rush" }).click();
  await box.getByRole("button", { name: "Cancel" }).click();
  await expect(box.getByRole("button", { name: "Discard changes?" })).toBeVisible();
  await box.getByRole("button", { name: "Discard changes?" }).click();
  await expect(box).toBeHidden();
});

test("a Classic express words its stops in the game's words and offers no Modern helpers", async ({ page }) => {
  await openPage(page, PAGE);
  await page.getByRole("button", { name: "A Classic express…" }).click();
  const box = page.getByRole("dialog", { name: "Schedule: Express Elevator (floors B1-15)" });
  await expect(box).toBeVisible();
  await expect(box.getByText("Stops at the ground floor, every 15th floor and every basement")).toBeVisible();
  // A Classic express can turn off any stop it may make, its top end included.
  await expect(box.getByRole("checkbox", { name: "Serve floor 15" })).toBeChecked();
  await expect(box.getByRole("button", { name: "Auto-tune" })).toHaveCount(0);
  await expect(box.getByRole("button", { name: "Rush" })).toHaveCount(0);
  await expect(box.getByText("Cars on shift by hour (Advanced)")).toHaveCount(0);
  await expect(box.locator(".modal-box")).toHaveScreenshot("elevator-schedule-classic-express.png");
  await box.getByRole("button", { name: "Cancel" }).click();
  await expect(box).toBeHidden();
});
