import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/fluidfunctionalism/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/fluidfunctionalism";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("fluidfunctionalism catalogue", () => {
  test("lists its item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Fluid Functionalism" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Fluid Functionalism/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    // A single item: the sidebar shows no count beside the name.
    expect(meta.count).toBe(1);
    await expect(link).toHaveText(/^Fluid Functionalism$/);
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("the preview works: checking the row next to a checked one merges their backgrounds", async ({ page }) => {
    await page.goto(ROUTE);
    const preview = page.locator('[data-slug="checkbox-group"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const second = preview.getByRole("checkbox", { name: "Bananes" });
    await expect(second).not.toBeChecked();
    await second.click();
    await expect(second).toBeChecked();
    await expect(preview.getByRole("checkbox", { name: "Pommes" })).toBeChecked();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/checkbox-group`);
    await expect(page.getByRole("heading", { level: 1, name: "Cases à cocher dont la sélection se fond en un bloc" })).toBeVisible();
    await expect(page.getByText("@dahomey/fluid-checkbox-group").first()).toBeVisible();
  });

  test("its item is also filed by usage: under Formulaires › Cases et boutons radio", async ({ page }) => {
    await page.goto("/catalogue/formulaires/cases-et-boutons-radio?categorie=fluidfunctionalism");
    await expect(page.getByTestId("imported-category-fluidfunctionalism")).toContainText(String(meta.items.filter((i) => i.usage === "f-cases").length));
    await expect(page.locator('[data-slug="checkbox-group"]')).toBeVisible();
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
