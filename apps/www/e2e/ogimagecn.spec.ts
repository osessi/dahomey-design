import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/ogimagecn/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/ogimagecn";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // A card is a picture of a 1200 × 630 share image (role="img", hidden from assistive tech): its colours
    // are the image's own. Everything around it, the card frame included, is checked.
    const { violations } = await axe.run({ exclude: [["[data-og-card]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("ogimagecn catalogue", () => {
  test("lists every card by sub-category with real counts; the sidebar lists it under Par source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "ogimagecn" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^ogimagecn/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
  });

  test("a card is the 1200 × 630 image itself, in French", async ({ page }) => {
    await page.goto(`${ROUTE}/product`);
    await expect(page.getByRole("heading", { level: 1, name: "Carte de partage produit" })).toBeVisible();
    const card = page.locator("[data-testid=imported-preview]").first();
    await expect(card).toContainText("Jarre en terre cuite", { timeout: 30_000 });
    await expect(card).toContainText("49 €");
    expect(await card.innerHTML()).toContain("/demo-media/produits/jar.webp");
  });

  test("its cards are also filed by usage (Affichage › Maquettes et widgets)", async ({ page }) => {
    await page.goto("/catalogue/affichage/maquettes-et-widgets?categorie=ogimagecn");
    await expect(page.locator('[data-slug="simple"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the cards (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?planche`);
        await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
        await expect(page.locator("[data-testid=imported-preview][data-ready]")).toHaveCount(meta.count, { timeout: 60_000 });
        await page.waitForTimeout(1500);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});

