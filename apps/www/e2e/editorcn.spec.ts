import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/editorcn/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/editorcn";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run(document);
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("editorcn catalogue", () => {
  test("lists every editor by sub-category with real counts; the sidebar lists it under Par source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "editorcn" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^editorcn/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
  });

  test("the rich text field is a real editor: typing and bold reach the document", async ({ page }) => {
    await page.goto(`${ROUTE}/rich-text-field`);
    await expect(page.getByRole("heading", { level: 1, name: "Champ de texte riche" })).toBeVisible();
    const editor = page.locator(".ProseMirror").first();
    await expect(editor).toContainText("jarre en terre cuite", { timeout: 30_000 });
    await editor.click();
    await page.keyboard.press("End");
    await page.keyboard.type(" Pièce unique.");
    await expect(editor).toContainText("Pièce unique.");
    await expect(page.getByText(/\d+ \/ 280/)).toBeVisible();
  });

  test("the comment box posts a comment in French", async ({ page }) => {
    await page.goto(`${ROUTE}/comment-box`);
    const box = page.locator("[data-testid=imported-preview]").first();
    await expect(box).toContainText("Commentaires", { timeout: 30_000 });
    const composer = box.locator(".ProseMirror").last();
    await composer.click();
    await page.keyboard.type("Validé de mon côté.");
    await box.getByRole("button", { name: "Publier" }).click();
    await expect(box).toContainText("Validé de mon côté.");
  });

  test("its items are also filed by usage (Collaboration › Commentaires et présence)", async ({ page }) => {
    await page.goto("/catalogue/collaboration/commentaires-et-presence?categorie=editorcn");
    await expect(page.locator('[data-slug="comment-box"]')).toBeVisible();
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
        await page.waitForTimeout(1500);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
