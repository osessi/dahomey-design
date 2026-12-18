import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/uibrik/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/uibrik";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("uibrik catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "uibrik" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^uibrik/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and a preview works: the stepper button becomes a quantity", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=boutons`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "boutons").length);
    const preview = page.locator('[data-slug="stepper-button"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("button", { name: /Add to cart/ }).click();
    await expect(preview.getByRole("group", { name: "Quantity" })).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/swap-fields`);
    await expect(page.getByRole("heading", { level: 1, name: "Champs départ et arrivée à intervertir" })).toBeVisible();
    await expect(page.getByText("@dahomey/uibrik-swap-fields").first()).toBeVisible();
  });

  test("its items are also filed by usage: the text animations under Animations › Animations de texte", async ({ page }) => {
    await page.goto("/catalogue/animations/animations-de-texte?categorie=uibrik");
    await expect(page.getByRole("heading", { level: 1, name: "Animations de texte" })).toBeVisible();
    await expect(page.getByTestId("imported-category-uibrik")).toContainText(String(meta.items.filter((i) => i.usage === "an-texte").length));
    await expect(page.locator('[data-slug="tracking-in"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=saisie`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
