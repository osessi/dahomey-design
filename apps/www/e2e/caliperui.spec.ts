import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/caliperui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/caliperui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party components shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("caliperui catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Caliper UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Caliper UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and a preview works: adding a day draws a tally mark", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=compteurs`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "compteurs").length);
    const preview = page.locator('[data-slug="tally-count"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview.getByText("13 days")).toBeVisible();
    await preview.getByRole("button", { name: "Add a day" }).click();
    await expect(preview.getByText("14 days")).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/moon-phase`);
    await expect(page.getByRole("heading", { level: 1, name: "Phase de lune" })).toBeVisible();
    await expect(page.getByText("@dahomey/caliperui-moon-phase").first()).toBeVisible();
  });

  test("its items are also filed by usage: the status glyphs under Retours et états › Statuts", async ({ page }) => {
    await page.goto("/catalogue/retours/statuts?categorie=caliperui");
    await expect(page.getByRole("heading", { level: 1, name: "Statuts" })).toBeVisible();
    await expect(page.getByTestId("imported-category-caliperui")).toContainText(String(meta.items.filter((i) => i.usage === "r-statuts").length));
    await expect(page.locator('[data-slug="status-icon"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=instruments`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
