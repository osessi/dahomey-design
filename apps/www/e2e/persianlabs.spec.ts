import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/persianlabs/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/persianlabs";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("PersianLabs/ui catalogue", () => {
  test("lists every item by sub-category with real counts and credits the author without a licence", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "PersianLabs/ui" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^PersianLabs\/ui/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("aucune licence");
  });

  test("a preview shows the source's demo with French copy", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=commerce`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "commerce").length);
    const preview = page.locator('[data-slug="receipt-printer"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByRole("button", { name: "Rejouer le paiement" })).toBeVisible({ timeout: 15_000 });
    await expect(preview.getByText("Commande validée")).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/elastic-range-slider`);
    await expect(page.getByRole("heading", { level: 1, name: "Curseur de fourchette élastique" })).toBeVisible();
    await expect(page.getByText("@dahomey/persianlabs-elastic-range-slider").first()).toBeVisible();
  });

  test("its items are also filed by usage: the range slider under Curseurs de valeur", async ({ page }) => {
    await page.goto("/catalogue/formulaires/curseurs-de-valeur?categorie=persianlabs");
    await expect(page.getByRole("heading", { level: 1, name: "Curseurs de valeur" })).toBeVisible();
    await expect(page.getByTestId("imported-category-persianlabs")).toContainText(String(meta.items.filter((i) => i.usage === "f-curseurs").length));
    await expect(page.locator('[data-slug="elastic-range-slider"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=commerce`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
