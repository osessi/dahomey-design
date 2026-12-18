import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/taut/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/taut";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Taut UI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Taut UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Taut UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is Taut's own particle", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=navigation`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "navigation").length);
    const deps = page.locator('[data-slug="p-collapsible-1"] [data-testid=imported-preview]');
    await expect(deps).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(deps).toContainText("tailwindcss");
  });

  test("previews are interactive: a parent checkbox checks its permissions", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=selection`);
    const preview = page.locator('[data-slug="p-checkbox-group-2"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const write = preview.getByRole("checkbox", { name: "Write deployments" });
    await expect(write).not.toBeChecked();
    await preview.getByRole("checkbox", { name: "Workspace permissions" }).click();
    await expect(write).toBeChecked();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/p-button-1`);
    await expect(page.getByRole("heading", { level: 1, name: "Bouton à pression élastique" })).toBeVisible();
    await expect(page.getByText("@dahomey/taut-p-button-1").first()).toBeVisible();
  });

  test("its particles are also filed by usage: the buttons under Blocs › Boutons", async ({ page }) => {
    await page.goto("/catalogue/blocs/boutons?categorie=taut");
    await expect(page.getByRole("heading", { level: 1, name: "Boutons" })).toBeVisible();
    await expect(page.getByTestId("imported-category-taut")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-boutons").length));
    await expect(page.locator('[data-slug="p-button-1"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=selection`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
