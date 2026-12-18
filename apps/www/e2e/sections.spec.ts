import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { SECTION_ITEMS } from "../lib/sections/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.use({ locale: "fr-FR" });

test.describe("Sections marketing", () => {
  test("sidebar: Sections marketing under « Par source », lit, with the real count", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/sections");
    const group = page.getByTestId("nav-group-par-source");
    await expect(group.locator('[aria-current="page"]')).toHaveText(new RegExp(`^Sections marketing\\s*${SECTION_ITEMS.length}`));
  });

  test("every item page renders its demo and its install command", async ({ page }) => {
    for (const item of SECTION_ITEMS) {
      await page.goto(`/sections/${item.slug}`);
      await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
      await expect(page.getByTestId("section-install")).toContainText(item.slug);
      await expect(page.getByTestId("section-preview").locator("*").first()).toBeAttached();
    }
  });

  test("the hero prompt searches the real registry", async ({ page }) => {
    await page.goto("/sections/hero-prompt");
    const preview = page.getByTestId("section-preview");
    await preview.getByRole("button", { name: "Une page de tarifs" }).click();
    await preview.getByRole("button", { name: /Chercher/ }).click();
    await expect(preview.getByTestId("hero-prompt-progress")).toBeVisible();
    await expect(preview.getByRole("link", { name: "Estimateur de tarif" })).toBeVisible({ timeout: 8000 });
  });

  test("the status page checks the site for real", async ({ page }) => {
    await page.goto("/sections/status-page");
    // A verdict from real requests: in production every address answers fast.
    await expect(page.getByTestId("section-preview").getByText(/^(Tous les services répondent|Certains services répondent lentement|Un service ne répond pas)$/)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("section-preview").getByText(/^\d+ ms · \/docs$/)).toBeVisible();
  });

  test("the contact dialog opens from a #contact link and refuses an empty form", async ({ page }) => {
    await page.goto("/sections/contact-dialog");
    await page.getByRole("link", { name: "Lien #contact" }).click();
    const dialog = page.getByRole("dialog", { name: "Écrivez-nous." });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /Envoyer le message/ }).click();
    await expect(dialog.getByText("Indiquez votre prénom.")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  for (const scheme of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
        const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, locale: "fr-FR" });
        const page = await ctx.newPage();
        for (const path of ["/sections", "/sections/pricing-estimator", "/sections/revenue-calculator", "/sections/status-page"]) {
          await page.goto(path);
          await page.waitForTimeout(1500);
          expect(await axeViolations(page), path).toEqual([]);
        }
        await ctx.close();
      });
});
