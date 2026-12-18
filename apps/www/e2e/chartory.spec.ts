import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/chartory/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/chartory";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Chartory catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Chartory" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Chartory/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is Chartory's own chart with its sample", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=planning`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "planning").length);
    const gantt = page.locator('[data-slug="gantt"] [data-testid=imported-preview]');
    await expect(gantt).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(gantt.locator("svg").first()).toBeVisible();
    await expect(gantt).toContainText("Dock 1");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/gantt`);
    await expect(page.getByRole("heading", { level: 1, name: "Diagramme de Gantt" })).toBeVisible();
    await expect(page.getByText("@dahomey/chartory-gantt").first()).toBeVisible();
  });

  test("its charts are also filed by usage, under Graphiques", async ({ page }) => {
    await page.goto("/catalogue/graphiques/chaleur-et-nuages?categorie=chartory");
    await expect(page.getByTestId("imported-category-chartory")).toContainText(String(meta.items.filter((i) => i.usage === "g-chaleur").length));
    await expect(page.locator('[data-slug="term-cloud"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=flux`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
