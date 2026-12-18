import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/odysseyui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/odysseyui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Odyssey UI catalogue", () => {
  test("lists every item by sub-category with real counts and credits the author without a licence", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Odyssey UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Odyssey UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("aucune licence");
  });

  test("a preview shows the source's demo with neutral French copy", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=ia`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "ia").length);
    const preview = page.locator('[data-slug="thought-chain"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByText("Comprendre le projet")).toBeVisible({ timeout: 15_000 });
    await expect(preview.getByText("En cours")).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/tree-filter`);
    await expect(page.getByRole("heading", { level: 1, name: "Filtre arborescent" })).toBeVisible();
    await expect(page.getByText("@dahomey/odyssey-tree-filter").first()).toBeVisible();
  });

  test("its items are also filed by usage: the pricing blocks under Blocs › Tarifs", async ({ page }) => {
    await page.goto("/catalogue/blocs/tarifs?categorie=odysseyui");
    await expect(page.getByRole("heading", { level: 1, name: "Tarifs" })).toBeVisible();
    await expect(page.getByTestId("imported-category-odysseyui")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-tarifs").length));
    await expect(page.locator('[data-slug="pricing-1"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=tarifs`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
