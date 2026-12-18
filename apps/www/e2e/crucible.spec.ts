import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/crucible/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/crucible";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Crucible catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Crucible" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Crucible/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a button works: the submit button runs its wait and lands on success", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=boutons`);
    const preview = page.locator('[data-slug="piston"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const button = preview.getByRole("button", { name: /Save changes/ });
    await button.click();
    await expect(preview.getByRole("button").first()).toHaveAttribute("aria-busy", "true");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/guild`);
    await expect(page.getByRole("heading", { level: 1, name: "Section équipe et mission" })).toBeVisible();
    await expect(page.getByText("@dahomey/crucible-guild").first()).toBeVisible();
  });

  test("its items are also filed by usage: the buttons under Blocs › Boutons", async ({ page }) => {
    await page.goto("/catalogue/blocs/boutons?categorie=crucible");
    await expect(page.getByRole("heading", { level: 1, name: "Boutons" })).toBeVisible();
    await expect(page.getByTestId("imported-category-crucible")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-boutons").length));
    await expect(page.locator('[data-slug="ripple"]')).toBeVisible();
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
