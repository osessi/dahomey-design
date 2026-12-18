import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/fancyui-rama/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/fancyui-rama";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Fancy UI (fancy-ui.rama.app) catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Animations", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Fancy UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Fancy UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("the gift opens on click and shows what it holds", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=objets`);
    const preview = page.locator('[data-slug="gift-reveal"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("button", { name: "Ouvrir le cadeau" }).click();
    await expect(preview.getByText("Merci")).toBeVisible({ timeout: 10_000 });
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/datamosh-transition`);
    await expect(page.getByRole("heading", { level: 1, name: "Transition de page en datamosh" })).toBeVisible();
    await expect(page.getByText("@dahomey/rama-datamosh-transition").first()).toBeVisible();
  });

  test("its items are also filed by usage: under Animations › Objets animés", async ({ page }) => {
    await page.goto("/catalogue/animations/objets-animes?categorie=fancyui-rama");
    await expect(page.getByTestId("imported-category-fancyui-rama")).toContainText(String(meta.items.filter((i) => i.usage === "an-objets").length));
    await expect(page.locator('[data-slug="ornament"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(ROUTE);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
