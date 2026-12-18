import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/devsloka/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/devsloka";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Devsloka UI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Devsloka UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Devsloka UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("the mascots react: changing the hat puts one on every mascot", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=mascottes`);
    const preview = page.locator('[data-slug="fuzzy-mascot"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const party = preview.getByRole("radio", { name: "party" });
    await party.click();
    await expect(party).toHaveAttribute("aria-checked", "true");
    await expect(preview.getByText("Devsloka", { exact: true })).toHaveCount(0);
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/fuzzy-mascot`);
    await expect(page.getByRole("heading", { level: 1, name: "Mascottes en peluche qui suivent le curseur" })).toBeVisible();
    await expect(page.getByText("@dahomey/devsloka-fuzzy-mascot").first()).toBeVisible();
  });

  test("its items are also filed by usage: the heroes under Blocs › Héros", async ({ page }) => {
    await page.goto("/catalogue/blocs/heros?categorie=devsloka");
    await expect(page.getByRole("heading", { level: 1, name: "Héros" })).toBeVisible();
    await expect(page.getByTestId("imported-category-devsloka")).toContainText(String(meta.items.filter((i) => i.usage === "blocs-heros").length));
    await expect(page.locator('[data-slug="hero-section-four"]')).toBeVisible();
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
