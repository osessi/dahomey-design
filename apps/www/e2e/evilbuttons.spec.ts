import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/evilbuttons/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/evilbuttons";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Evil Buttons catalogue", () => {
  test("lists every button by sub-category with real counts; the sidebar lists the source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Evil Buttons" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Evil Buttons/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("Apache-2.0");
  });

  test("a sub-category filters the list, and the doubt button asks again in French", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=gardes`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "gardes").length);
    const preview = page.locator('[data-slug="doubt-button"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const button = preview.getByRole("button").first();
    await expect(button).toContainText("Tout supprimer");
    await button.click();
    await expect(preview).toContainText("Vous êtes sûr ?");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/movie-pass`);
    await expect(page.getByRole("heading", { level: 1, name: "Bouton billet de cinéma" })).toBeVisible();
    await expect(page.getByText("@dahomey/evil-movie-pass").first()).toBeVisible();
  });

  test("its buttons are also filed by usage: under Blocs › Boutons", async ({ page }) => {
    await page.goto("/catalogue/blocs/boutons?categorie=evilbuttons");
    await expect(page.getByTestId("imported-category-evilbuttons")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-boutons").length));
    await expect(page.locator('[data-slug="thruster-button"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=effets`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
