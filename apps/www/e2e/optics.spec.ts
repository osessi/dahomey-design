import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/optics/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/optics";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("optics catalogue", () => {
  test("lists every item with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Optics" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Optics/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview works: show more unfolds the rest of the text", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=contenu`);
    const preview = page.locator('[data-slug="show-more"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("button", { name: /show more/i }).click();
    await expect(preview.getByText(/At noon the lake goes quiet/)).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/guided-tour`);
    await expect(page.getByRole("heading", { level: 1, name: "Visite guidée pas à pas" })).toBeVisible();
    await expect(page.getByText("@dahomey/optics-guided-tour").first()).toBeVisible();
  });

  test("its items are also filed by usage: the guided tour under Navigation › Étapes et visites guidées", async ({ page }) => {
    await page.goto("/catalogue/navigation/etapes-et-visites-guidees?categorie=optics");
    await expect(page.getByTestId("imported-category-optics")).toContainText("1");
    await expect(page.locator('[data-slug="guided-tour"]')).toBeVisible();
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
