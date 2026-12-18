import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/snapcn/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/snapcn";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party video scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("snapcn catalogue", () => {
  test("lists every item by sub-category with real counts, with the Remotion licence notice", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "snapcn" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^snapcn/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
    await expect(page.getByRole("link", { name: "Lire la licence Remotion" }).first()).toHaveAttribute("href", "https://www.remotion.dev/license");
  });

  test("a preview plays the composition in the Remotion player with neutral French copy", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=texte`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "texte").length);
    const preview = page.locator('[data-slug="text-reveal"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("Découvrez", { timeout: 15_000 });
  });

  test("under reduced motion a preview holds one settled frame", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${ROUTE}?categorie=texte`);
    const preview = page.locator('[data-slug="text-reveal"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toContainText("Découvrez la facturation Lagune", { timeout: 30_000 });
    const first = await preview.innerHTML();
    await page.waitForTimeout(1500);
    expect(await preview.innerHTML()).toBe(first);
    await context.close();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/karaoke-captions`);
    await expect(page.getByRole("heading", { level: 1, name: "Sous-titres karaoké" })).toBeVisible();
    await expect(page.getByText("@dahomey/snapcn-karaoke-captions").first()).toBeVisible();
  });

  test("its items are also filed by usage: text scenes under Animations › Animations de texte", async ({ page }) => {
    await page.goto("/catalogue/animations/animations-de-texte?categorie=snapcn");
    await expect(page.getByRole("heading", { level: 1, name: "Animations de texte" })).toBeVisible();
    await expect(page.getByTestId("imported-category-snapcn")).toContainText(String(meta.items.filter((i) => i.usage === "an-texte").length));
    await expect(page.locator('[data-slug="karaoke-captions"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=scenes`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
