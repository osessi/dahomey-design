import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/themesdev/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/themesdev";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("themes.dev UI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "themes.dev UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^themes\.dev UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview shows the block's own sample content, with Dahomey's pictures", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=heros`);
    const hero = page.locator('[data-slug="hero"] [data-testid=imported-preview]');
    await expect(hero).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(hero).toContainText("Where are you going today?");
    await expect(hero.locator("img").first()).toHaveAttribute("src", /\/demo-media\//);
  });

  test("previews are interactive: the yearly switch changes the prices", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=tarifs`);
    const preview = page.locator('[data-slug="pricing"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("€36");
    await preview.getByRole("tab", { name: /Yearly/ }).click();
    await expect(preview).toContainText("€30");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/changelog-list`);
    await expect(page.getByRole("heading", { level: 1, name: "Journal des nouveautés" })).toBeVisible();
    await expect(page.getByText("@dahomey/themesdev-changelog-list").first()).toBeVisible();
  });

  test("its items are also filed by usage: the pricing blocks under Blocs › Tarifs", async ({ page }) => {
    await page.goto("/catalogue/blocs/tarifs?categorie=themesdev");
    await expect(page.getByRole("heading", { level: 1, name: "Tarifs" })).toBeVisible();
    await expect(page.getByTestId("imported-category-themesdev")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-tarifs").length));
    await expect(page.locator('[data-slug="comparison-table"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=tarifs`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
