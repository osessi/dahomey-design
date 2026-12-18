import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/filtersui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/filtersui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("FiltersUI catalogue", () => {
  test("lists every item with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "FiltersUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^FiltersUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview works: Clear all empties the applied filters", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=actifs`);
    const preview = page.locator('[data-slug="applied-filters"] [data-testid=imported-preview]');
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("4 of 12 cars");
    await preview.getByRole("button", { name: "Clear all" }).click();
    await expect(preview).toContainText("12 of 12 cars");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/sentence-search`);
    await expect(page.getByRole("heading", { level: 1, name: "Recherche en une phrase" })).toBeVisible();
    await expect(page.getByText("@dahomey/filtersui-sentence-search").first()).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(ROUTE);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
