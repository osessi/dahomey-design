import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/formbuilder/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/form-builder";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run(document);
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("Form Builder catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Par source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Form Builder" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Form Builder/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
  });

  test("the penalty upload takes a kick when a spot of the goal is clicked", async ({ page }) => {
    await page.goto(`${ROUTE}/penalty-upload`);
    const game = page.locator("[data-testid=imported-preview]").first();
    await expect(game).toContainText("devis-atlantique-fret.pdf", { timeout: 30_000 });
    await expect(game).toContainText("Aucun tir pour l'instant");
    await game.focus();
    await page.keyboard.press("Tab");
    const file = game.getByRole("button", { name: /Tirez le penalty avec/ });
    await file.focus();
    await page.keyboard.press("Enter");
    await expect(game).not.toContainText("Aucun tir pour l'instant", { timeout: 10_000 });
  });

  test("the masked input formats what is typed", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=champs`);
    const card = preview(page, "masked-input");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const input = card.getByRole("textbox");
    await input.fill("");
    await input.pressSequentially("0161234567");
    await expect(input).toHaveValue("01 61 23 45 67");
  });

  test("its uploads are also filed by usage (Formulaires › Dépôt de fichiers)", async ({ page }) => {
    await page.goto("/catalogue/formulaires/depot-de-fichiers?categorie=formbuilder");
    await expect(page.locator('[data-slug="basketball-upload"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, previews included (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?planche`);
        await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
        await expect(page.locator("[data-testid=imported-preview][data-ready]")).toHaveCount(meta.count, { timeout: 60_000 });
        await page.waitForTimeout(1000);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
