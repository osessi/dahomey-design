import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/bjork/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/bjork";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("BJORK UI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "BJORK UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^BJORK UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is BJORK UI's own scene", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=graphiques`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "graphiques").length);
    const route = page.locator('[data-slug="route-trace"] [data-testid=imported-preview]');
    await expect(route).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    // The scene's own content comes with the component.
    await expect(route).toContainText("Gateway");
  });

  test("previews are interactive: a feedback thumb opens its reasons", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=ia`);
    const preview = page.locator('[data-slug="response-feedback"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview.getByText("Too long")).toHaveCount(0);
    await preview.getByRole("button", { name: "Bad response" }).or(preview.getByRole("radio", { name: "Bad response" })).first().click();
    await expect(preview.getByText("Too long")).toBeVisible();
  });

  test("an item page shows its French title, its install command and its scene file", async ({ page }) => {
    await page.goto(`${ROUTE}/cohort-retention`);
    await expect(page.getByRole("heading", { level: 1, name: "Tableau de rétention par cohorte" })).toBeVisible();
    await expect(page.getByText("@dahomey/bjork-cohort-retention").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("previews/charts/cohort-retention.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/bjork/previews/charts/cohort-retention.tsx");
  });

  test("its items are also filed by usage: the text animations under Animations › Animations de texte", async ({ page }) => {
    expect(meta.items.filter((i) => i.category === "text-animations").every((i) => (i as { usage?: string }).usage === "an-texte")).toBe(true);
    await page.goto("/catalogue/animations/animations-de-texte?categorie=bjork");
    await expect(page.getByRole("heading", { level: 1, name: "Animations de texte" })).toBeVisible();
    await expect(page.getByTestId("imported-category-bjork")).toContainText(String(meta.items.filter((i) => i.category === "text-animations").length));
    await expect(page.locator('[data-slug="weight-wave"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=cartes`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
