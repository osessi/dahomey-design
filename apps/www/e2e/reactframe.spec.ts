import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/reactframe/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/reactframe";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("ReactFrame catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "ReactFrame" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^ReactFrame/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and a preview shows ReactFrame's own sample content", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=agents`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "agents").length);
    const roster = page.locator('[data-slug="bot-roster-overview"] [data-testid=imported-preview]');
    await roster.scrollIntoViewIfNeeded();
    await expect(roster).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(roster).toContainText("Bot roster");
  });

  test("previews are interactive: picking a credit pack updates the buy button", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=tarifs`);
    const preview = page.locator('[data-slug="credit-pack-picker"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("radio").first().click();
    await expect(preview.getByRole("button", { name: /^Buy 500 / })).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/batch-job-matrix`);
    await expect(page.getByRole("heading", { level: 1, name: "Matrice d'un traitement par lot" })).toBeVisible();
    await expect(page.getByText("@dahomey/reactframe-batch-job-matrix").first()).toBeVisible();
  });

  test("its items are also filed by usage: the agent screens under Agents IA › Agents et pilotage", async ({ page }) => {
    await page.goto("/catalogue/ia/agents-et-pilotage?categorie=reactframe");
    await expect(page.getByRole("heading", { level: 1, name: "Agents et pilotage" })).toBeVisible();
    await expect(page.getByTestId("imported-category-reactframe")).toContainText(String(meta.items.filter((i) => i.usage === "ia-agents").length));
    await expect(page.locator('[data-slug="bot-roster-overview"]')).toBeVisible();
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
