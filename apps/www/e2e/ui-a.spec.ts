import { expect, type Page, test } from "@playwright/test";

const angle = (page: Page) =>
  page
    .getByRole("button", { name: "Argent" })
    .first()
    .evaluate((el) => getComputedStyle(el, "::after").getPropertyValue("--dahomey-angle"));

test("silver hairline highlight really turns", async ({ page }) => {
  await page.goto("/dev/ui-a");
  const first = await angle(page);
  await expect.poll(() => angle(page), { timeout: 3_000 }).not.toBe(first);
});

test("silver hairline is still under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/dev/ui-a");
  const silver = page.getByRole("button", { name: "Argent" }).first();
  expect(await silver.evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("none");
  const first = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(first);
});

test("button shortcut clicks the button", async ({ page }) => {
  await page.goto("/dev/ui-a");
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(page.getByText("Continuer pressé 1 fois").first()).toBeVisible();
});
