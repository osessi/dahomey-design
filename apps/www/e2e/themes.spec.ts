import { expect, test, type Page } from "@playwright/test";
import { primaryContrast } from "../lib/theme/export";
import { PRESET_IDS, PRESETS } from "../lib/theme/presets";

const axePath = require.resolve("axe-core/axe.min.js");

async function hydrated(page: Page) {
  const button = page.getByTestId("theme-tile-kente").getByRole("button", { name: /^Kente/ });
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))))
    .toBe(true);
}

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (c: unknown) => Promise<{ violations: { id: string; nodes: { target: string[]; any?: { message: string }[] }[] }[] }> } }).axe.run(
      document.querySelector("main"),
    );
    return result.violations.map((v) => `${v.id}: ${JSON.stringify(v.nodes.map((n) => [n.target, n.any?.[0]?.message]))}`);
  });
}

test.describe("themes page", () => {
  test.use({ colorScheme: "dark" });

  test("shows ten live scenes, each in its own tokens", async ({ page }) => {
    await page.goto("/docs/themes");
    const scenes = page.getByTestId("theme-scene");
    await expect(scenes).toHaveCount(PRESET_IDS.length + 1);
    // A scene's primary is its preset's, whatever the site's theme is.
    const primary = await page
      .getByTestId("theme-tile-ganvie")
      .getByTestId("theme-scene")
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--primary").trim());
    expect(primary).toBe(PRESETS.ganvie.dark.primary);
  });

  test("a scene following the site takes its preset's light colours", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    await page.goto("/docs/themes");
    const primary = await page
      .getByTestId("theme-tile-encre")
      .getByTestId("theme-scene")
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--primary").trim());
    expect(primary).toBe(PRESETS.encre.light.primary);
    await context.close();
  });

  test("picking a theme applies it to the site and persists", async ({ page }) => {
    await page.goto("/docs/themes");
    await hydrated(page);
    await page.getByTestId("theme-tile-baobab").getByTestId("theme-scene").click({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-preset", "baobab");
    await expect(page.getByTestId("theme-tile-baobab").getByText("Actif")).toBeVisible();
    await expect(page.getByTestId("theme-tile-laterite").getByText("Actif")).toBeHidden();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-preset", "baobab");
  });

  test("the first paint already shows the saved theme, before hydration", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    await context.addInitScript(() => {
      localStorage.setItem("dahomey:preset", "sahel");
      localStorage.setItem("dahomey:mode", "light");
    });
    const page = await context.newPage();
    // No app script runs: what shows is the server HTML plus the inline head script only.
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/docs/themes", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-preset", "sahel");

    const sahel = page.getByTestId("theme-tile-sahel");
    const laterite = page.getByTestId("theme-tile-laterite");
    await expect(sahel.getByText("Actif")).toBeVisible();
    await expect(sahel.getByText("Choisir")).toBeHidden();
    await expect(laterite.getByText("Actif")).toBeHidden();
    await expect(laterite.getByText("Choisir")).toBeVisible();
    expect(await sahel.evaluate((el) => getComputedStyle(el).outlineColor)).toBe("rgb(154, 90, 44)"); // #9a5a2c, Sahel light
    // Hex values and contrast in the saved (light) mode.
    await expect(sahel.getByText(PRESETS.sahel.light.primary, { exact: true })).toBeVisible();
    await expect(sahel.getByText(PRESETS.sahel.dark.primary, { exact: true })).toBeHidden();
    await expect(sahel.getByText(primaryContrast(PRESETS.sahel.light.primary).shown)).toBeVisible();
    await context.close();
  });

  test("the preset install URL serves the theme", async ({ request }) => {
    const res = await request.get("/r/theme?preset=nuit");
    expect(res.ok()).toBe(true);
    const item = await res.json();
    expect(item.cssVars.light.primary).toBe(PRESETS.nuit.light.primary);
    expect(item.cssVars.dark.primary).toBe(PRESETS.nuit.dark.primary);
  });

  for (const width of [1280, 390]) {
    for (const scheme of ["dark", "light"] as const) {
      test(`no axe violations at ${width}px in ${scheme} mode`, async ({ browser }) => {
        // Eleven live scenes make a large tree for axe.
        test.setTimeout(90_000);
        const context = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 } });
        const page = await context.newPage();
        await page.goto("/docs/themes");
        await hydrated(page);
        await page.getByTestId("theme-tile-laterite").getByRole("button", { name: "Exporter Latérite" }).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
