import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/klar/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/klar";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Klar catalogue", () => {
  test("lists every chart by family with real counts; the sidebar lists it under its source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Klar" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Klar/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a family filters the list, and each preview is Klar's own scene with its sample data", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=marches`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "marches").length);
    const curve = page.locator('[data-slug="fin-yield-curve"] [data-testid=imported-preview]');
    await expect(curve).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(curve.locator("svg").first()).toBeVisible();
  });

  test("a dashboard renders whole in its frame", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=tableaux`);
    const orbit = page.locator('[data-slug="dashboard-orbit"] [data-testid=imported-preview]');
    await expect(orbit).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(orbit).toContainText("Connect repository");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/sci-kaplan-meier`);
    await expect(page.getByRole("heading", { level: 1, name: "Courbes de survie de Kaplan-Meier" })).toBeVisible();
    await expect(page.getByText("@dahomey/klar-sci-kaplan-meier").first()).toBeVisible();
  });

  test("its charts are also filed by usage (Graphiques › Finance et marchés)", async ({ page }) => {
    await page.goto("/catalogue/graphiques/finance-et-marches?categorie=klar");
    await expect(page.getByTestId("imported-category-klar")).toContainText(String(meta.items.filter((i) => i.usage === "g-finance").length));
    await expect(page.locator('[data-slug="fin-option-payoff"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=statistiques`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
