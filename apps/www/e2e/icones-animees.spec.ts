import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ANIMATED_ICON_ITEMS, ICON_COUNT } from "../lib/animated-icons/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** The transforms of an icon's moving parts, to see whether it moved. */
const transforms = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => [...el.querySelectorAll("svg, svg *, span")].map((n) => getComputedStyle(n).transform + (n.getAttribute("d") ?? "")).join("|"));

test.use({ locale: "fr-FR" });

test("the sidebar lists the collection with its real count, and every item has its page", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/icones-animees");
  await expect(page.locator("#docs-sidebar").getByRole("link", { name: new RegExp(`^Icônes animées\\s*${ANIMATED_ICON_ITEMS.length}`) })).toBeVisible();
  await expect(page.locator("[data-icon]")).toHaveCount(ICON_COUNT);
  for (const item of ANIMATED_ICON_ITEMS) {
    await page.goto(`/icones-animees/${item.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
    await expect(page.getByTestId("animated-icon-install")).toHaveText(new RegExp(`@dahomey/${item.slug}$`));
  }
});

test("hovering a tile plays its icon once, and the icon comes back to rest", async ({ page }) => {
  await page.goto("/icones-animees");
  const tile = '[data-icon="gear"]';
  await expect(page.locator(tile)).toBeVisible();
  const rest = await transforms(page, tile);
  await page.hover(tile);
  await expect.poll(() => transforms(page, tile), { intervals: [50] }).not.toBe(rest);
  await page.mouse.move(0, 0);
  await expect.poll(() => transforms(page, tile)).toBe(rest);
});

test("a navigation row plays its icon from the keyboard", async ({ page }) => {
  await page.goto("/icones-animees");
  const row = page.getByTestId("nav-demo").getByRole("button", { name: "Projets" });
  const rest = await row.evaluate((el) => el.querySelector("path")!.getAttribute("d"));
  await row.focus();
  await expect.poll(() => row.evaluate((el) => el.querySelector("path")!.getAttribute("d")), { intervals: [50] }).not.toBe(rest);
});

test("nothing moves under prefers-reduced-motion", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", locale: "fr-FR" });
  const page = await ctx.newPage();
  await page.goto("/icones-animees");
  const tile = '[data-icon="gear"]';
  const rest = await transforms(page, tile);
  await page.hover(tile);
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(80);
    expect(await transforms(page, tile)).toBe(rest);
  }
  await ctx.close();
});

test("the keyword playground picks icons as you type", async ({ page }) => {
  await page.goto("/icones-animees/icon-by-keyword");
  const box = page.getByRole("textbox", { name: "Une ligne par fonctionnalité" });
  const list = page.getByRole("list", { name: "Icônes choisies" });
  // Typed again until the page has hydrated and the list follows.
  await expect(async () => {
    await box.fill("Export CSV\nFacturation");
    await expect(list.getByRole("listitem")).toHaveCount(2, { timeout: 1000 });
  }).toPass();
  await expect(list.locator("svg")).toHaveCount(2);
});

for (const scheme of ["dark", "light"] as const)
  for (const width of [1280, 390])
    test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, locale: "fr-FR" });
      const page = await ctx.newPage();
      for (const path of ["/icones-animees", "/icones-animees/animated-icon", "/icones-animees/icon-by-keyword", "/icones-animees/animated-icon-bell", "/icones-animees/animated-icon-phone"]) {
        await page.goto(path);
        await page.waitForTimeout(800);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await ctx.close();
    });
