import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/uiception/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/uiception";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("uiception catalogue", () => {
  test("lists every item by sub-category with real counts and the MIT credit", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "uiception" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^uiception/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview renders the block itself", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=tarifs`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "tarifs").length);
    const preview = page.locator('[data-slug="pricing-section-v6"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByRole("table", { name: "Plan comparison" })).toBeAttached({ timeout: 15_000 });
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/stats-section-v6`);
    await expect(page.getByRole("heading", { level: 1, name: "Chiffres d'assistance en gaufres" })).toBeVisible();
    await expect(page.getByText("@dahomey/uiception-stats-section-v6").first()).toBeVisible();
  });

  test("its items are also filed by usage: the pricing block under Blocs › Tarifs", async ({ page }) => {
    await page.goto("/catalogue/blocs/tarifs?categorie=uiception");
    await expect(page.getByRole("heading", { level: 1, name: "Tarifs" })).toBeVisible();
    await expect(page.getByTestId("imported-category-uiception")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-tarifs").length));
    await expect(page.locator('[data-slug="pricing-section-v6"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=chiffres`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
