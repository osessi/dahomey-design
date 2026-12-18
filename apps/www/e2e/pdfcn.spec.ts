import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/pdfcn/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/pdfcn";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // A sheet is a picture of a print document (role="img", hidden from assistive tech): its colours are the
    // PDF theme's own, checked for print, not the site's. Everything around it, the card included, is checked.
    const { violations } = await axe.run({ exclude: [["[data-pdf-sheet]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("pdfcn catalogue", () => {
  test("lists every document by sub-category with real counts; the sidebar lists it under Par source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "pdfcn" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^pdfcn/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("an invoice preview is the document itself, in French, with neutral sample content", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=factures`);
    const card = preview(page, "invoice-classic");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const sheet = card.locator("[data-pdf-sheet]");
    await expect(sheet).toContainText("Facturé à");
    await expect(sheet).toContainText("Atlantique Fret");
    await expect(sheet).toContainText("38 787,50 €");
    await expect(sheet).not.toContainText("pdfcn");
  });

  test("the item page shows the whole page, page numbers filled in", async ({ page }) => {
    await page.goto(`${ROUTE}/report-financial`);
    await expect(page.getByRole("heading", { level: 1, name: "Rapport financier trimestriel" })).toBeVisible();
    await expect(page.getByText("@dahomey/pdf-report-financial").first()).toBeVisible();
    const sheet = page.locator("[data-pdf-sheet]").first();
    await expect(sheet).toContainText("Suivi des chantiers", { timeout: 30_000 });
    const box = await sheet.boundingBox();
    expect(box!.height / box!.width).toBeGreaterThan(1.3);
  });

  test("its invoices are also filed by usage (Commerce › Factures et transactions)", async ({ page }) => {
    await page.goto("/catalogue/commerce/factures-et-transactions?categorie=pdfcn");
    await expect(page.getByTestId("imported-category-pdfcn")).toContainText("6");
    await expect(page.locator('[data-slug="invoice-modern"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the sheets (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?planche`);
        await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
        await expect(page.locator("[data-testid=imported-preview][data-ready]")).toHaveCount(meta.count, { timeout: 60_000 });
        await page.waitForTimeout(500);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
