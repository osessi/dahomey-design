import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/chamaac/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/chamaac";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("chamaac catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Chamaac" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Chamaac/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and the icons animate", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=icones`);
    // The grid shows the first page of the 63 icons; the sub-category carries the real count.
    await expect(page.getByTestId("imported-category-icones")).toContainText(String(meta.items.filter((i) => i.category === "icones").length));
    const preview = page.locator('[data-slug="bell-icon"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const svg = preview.locator("svg").first();
    const a = await svg.evaluate((e) => getComputedStyle(e).transform);
    await page.waitForTimeout(400);
    const b = await svg.evaluate((e) => getComputedStyle(e).transform);
    expect(a === b && a === "none").toBe(false);
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/heart-icon`);
    await expect(page.getByRole("heading", { level: 1, name: "Icône cœur qui bat" })).toBeVisible();
    await expect(page.getByText("@dahomey/chamaac-heart-icon").first()).toBeVisible();
  });

  test("its icons are also filed by usage: under Affichage › Icônes et pictogrammes", async ({ page }) => {
    await page.goto("/catalogue/affichage/icones-et-pictogrammes?categorie=chamaac");
    await expect(page.getByTestId("imported-category-chamaac")).toContainText(String(meta.items.filter((i) => i.usage === "a-icones").length));
    await expect(page.locator('[data-slug="bell-icon"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=boutons`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
