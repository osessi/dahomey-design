import { expect, test } from "@playwright/test";

test("theme_persists_without_flash", async ({ page }) => {
  await page.goto("/");
  const kente = page.getByRole("button", { name: /^Kente/ }).first();
  await expect
    .poll(() => kente.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))))
    .toBe(true);
  await kente.click();
  await page.getByRole("button", { name: "Clair" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-preset", "kente");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  // Block every Next.js script chunk on reload: React never hydrates, so whatever
  // the page shows comes from the server HTML plus the inline head script only.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.reload({ waitUntil: "domcontentloaded" });

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-preset", "kente");
  await expect(html).toHaveAttribute("data-theme", "light");
  const colours = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      primary: cs.getPropertyValue("--primary").trim(),
      background: getComputedStyle(document.body).backgroundColor,
    };
  });
  expect(colours.primary).toBe("#238052");
  expect(colours.background).toBe("rgb(248, 248, 245)");
});

test("custom palette persists before hydration", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Couleur primaire");
  // Wait for React to own the input, or the value would be reset on hydration.
  await expect
    .poll(() => input.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))))
    .toBe(true);
  await input.fill("#123456");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--primary")))
    .toBe("#123456");

  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.reload({ waitUntil: "domcontentloaded" });
  const vars = await page.evaluate(() => {
    const s = document.documentElement.style;
    return [s.getPropertyValue("--primary"), s.getPropertyValue("--primary-foreground")];
  });
  expect(vars).toEqual(["#123456", "#ffffff"]);
});

test("follows the system colour scheme when nothing is stored", async ({ browser }) => {
  const light = await browser.newContext({ colorScheme: "light" });
  const lightPage = await light.newPage();
  await lightPage.goto("/");
  await expect(lightPage.locator("html")).toHaveAttribute("data-theme", "light");
  await light.close();

  const dark = await browser.newContext({ colorScheme: "dark" });
  const darkPage = await dark.newPage();
  await darkPage.goto("/");
  await expect(darkPage.locator("html")).toHaveAttribute("data-theme", "dark");
  await dark.close();
});
