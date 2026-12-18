import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/davinciui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/davinciui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("DavinciUI catalogue", () => {
  test("lists every item by sub-category with real counts and the MIT credit", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "DavinciUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^DavinciUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview shows the source's demo with French copy", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=boutons`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "boutons").length);
    const preview = page.locator('[data-slug="nudge-button"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByRole("button", { name: "ESSAYER" })).toBeVisible({ timeout: 15_000 });
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/text-video-mask`);
    await expect(page.getByRole("heading", { level: 1, name: "Vidéo dans les lettres" })).toBeVisible();
    await expect(page.getByText("@dahomey/davinci-text-video-mask").first()).toBeVisible();
  });

  test("its items are also filed by usage: the button under Blocs › Boutons", async ({ page }) => {
    await page.goto("/catalogue/blocs/boutons?categorie=davinciui");
    await expect(page.getByRole("heading", { level: 1, name: "Boutons" })).toBeVisible();
    await expect(page.getByTestId("imported-category-davinciui")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-boutons").length));
    await expect(page.locator('[data-slug="nudge-button"]')).toBeVisible();
  });

  test("the preloaders have their own sub-section and replay inside their frame", async ({ page }) => {
    await page.goto("/catalogue/chargements/ecrans-de-prechargement?categorie=davinciui");
    await expect(page.getByRole("heading", { level: 1, name: "Écrans de préchargement" })).toBeVisible();
    await expect(page.getByTestId("imported-category-davinciui")).toContainText(String(meta.items.filter((i) => i.usage === "ch-prechargements").length));
    const preview = page.locator('[data-slug="staircase-preloader"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByRole("button", { name: "Rejouer" })).toBeVisible({ timeout: 20_000 });
    // The page itself never gets locked by a preview.
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  });

  test("the glass dock is filed under Affichage › Verre", async ({ page }) => {
    await page.goto("/catalogue/affichage/verre-et-liquid-glass?categorie=davinciui");
    await expect(page.locator('[data-slug="glass-scene-dock"]')).toBeVisible();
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
