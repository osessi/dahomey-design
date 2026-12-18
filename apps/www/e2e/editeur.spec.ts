import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { EDITOR_ITEMS } from "../lib/editor/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.use({ locale: "fr-FR" });

test("the sidebar lists the collection with its real count, and every item has its page", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/editeur");
  await expect(page.locator("#docs-sidebar").getByRole("link", { name: new RegExp(`^Éditeur et diapositives\\s*${EDITOR_ITEMS.length}`) })).toBeVisible();
  for (const item of EDITOR_ITEMS) {
    await page.goto(`/editeur/${item.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
    await expect(page.getByTestId("editor-install")).toHaveText(new RegExp(`@dahomey/${item.slug}$`));
  }
});

test("the rich editor opens blocks with /, mentions with @ and adds a table row from its toolbar", async ({ page }) => {
  await page.goto("/editeur/rich-editor");
  const box = page.getByRole("textbox", { name: "Éditeur de texte" });
  await box.locator("h1").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("/h2");
  await expect(page.getByRole("option", { name: /Titre 2/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Ordre du jour @nad");
  await page.getByRole("option", { name: /Nadia Diallo/ }).click();
  await expect(box.locator("h2", { hasText: "Ordre du jour" }).locator(".dh-mention")).toHaveText("@Nadia Diallo");
  await box.locator("td").first().click();
  const rows = await box.locator("tr").count();
  await page.getByRole("toolbar", { name: "Tableau" }).getByRole("button", { name: "Ligne en dessous" }).click();
  await expect(box.locator("tr")).toHaveCount(rows + 1);
});

test("the template preview fills the data and flags the missing field", async ({ page }) => {
  await page.goto("/editeur/template-editor");
  await page.getByRole("radio", { name: "Aperçu" }).click();
  const preview = page.getByRole("textbox", { name: "Aperçu du document" });
  await expect(preview).toContainText("Bonjour Awa,");
  await expect(preview).toContainText("2. Maquettes des écrans × 6 : 2 280,00 €");
  await expect(page.getByText("1 champ sans valeur")).toBeVisible();
});

test("the presentation moves with the keyboard and leaves with Escape", async ({ page }) => {
  await page.goto("/editeur/presentation-mode");
  const start = page.getByRole("button", { name: "Lancer la présentation" });
  await start.click();
  const dialog = page.getByRole("dialog", { name: "Présentation" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("status")).toHaveText("Diapositive 3 sur 9 : Ce que fait un schéma");
  await page.keyboard.press("End");
  await expect(dialog.getByRole("status")).toHaveText(/^Diapositive 9 sur 9/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(start).toBeFocused();
});

test("the slide editor opens a field from the canvas and reorders by keyboard", async ({ page }) => {
  await page.goto("/editeur/slide-editor");
  const preview = page.getByTestId("editor-preview");
  await preview.getByRole("group", { name: /^Aperçu de la diapositive/ }).locator('[data-field="title"]').click();
  await expect(preview.getByLabel("Titre", { exact: true })).toBeFocused();
  const first = preview.getByRole("button", { name: /^Diapositive 1 :/ });
  await first.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(preview.getByRole("button", { name: /^Diapositive 2 : Des diapositives/ })).toBeVisible();
});

for (const mode of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`no axe violations on the catalogue (${mode}, ${width}px)`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: "fr-FR" });
      await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
      const page = await context.newPage();
      await page.goto("/editeur");
      await expect(page.getByRole("textbox", { name: "Modèle de document" })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
      await context.close();
    });
  }
}
