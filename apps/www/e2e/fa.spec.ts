import { expect, type Page, test } from "@playwright/test";

const loader = (page: Page) => page.getByRole("status", { name: "Loading" }).first();
const marks = (page: Page) =>
  loader(page).evaluate((el) => [...el.querySelectorAll("[data-mark]")].map((m) => m.getAttribute("data-mark")).join(""));

test("fa loader animates and morphs", async ({ page }) => {
  await page.goto("/dev/fa");
  const animation = await loader(page)
    .locator(".dh-fa-mark")
    .first()
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).toBe("dh-fa-pulse");
  const first = await marks(page);
  await expect.poll(() => marks(page), { timeout: 5_000 }).not.toBe(first);
});

test("fa loader is still under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/dev/fa");
  const styles = await loader(page)
    .locator(".dh-fa-mark")
    .first()
    .evaluate((el) => ({
      animation: getComputedStyle(el).animationName,
      transition: getComputedStyle(el.querySelector("rect")!).transitionDuration,
    }));
  expect(styles.animation).toBe("none");
  expect(styles.transition).toBe("0s");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  const first = await marks(page);
  await page.waitForTimeout(3_000);
  expect(await marks(page)).toBe(first);
});
