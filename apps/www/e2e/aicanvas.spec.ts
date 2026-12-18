import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import andromeda from "../lib/imported/andromeda/meta.json";
import meta from "../lib/imported/aicanvas/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/aicanvas";
const SYSTEM = "/collections/andromeda";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("AI Canvas catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "AI Canvas" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^AI Canvas/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("glass pieces sit in their own Verre sub-category, on Dahomey's photographs", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=verre`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "verre").length);
    const menu = page.locator('[data-slug="glass-user-menu"] [data-testid=imported-preview]');
    await menu.scrollIntoViewIfNeeded();
    await expect(menu).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(menu).toContainText("Aïcha Bello");
    await expect(menu.locator("img").first()).toHaveAttribute("src", /\/demo-media\//);
  });

  test("previews are interactive: the cross-to-check switch really switches", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=interrupteurs`);
    const preview = page.locator('[data-slug="mark-toggle"] [data-testid=imported-preview]');
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const sw = preview.getByRole("switch");
    await expect(sw).toHaveAttribute("aria-checked", "false");
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/task-cards`);
    await expect(page.getByRole("heading", { level: 1, name: "Pile de cartes de tâches" })).toBeVisible();
    await expect(page.getByText("@dahomey/aicanvas-task-cards").first()).toBeVisible();
  });

  test("filed by usage: the glass pieces fill their own sub-section, Affichage › Verre et liquid glass", async ({ page }) => {
    await page.goto("/catalogue/affichage/verre-et-liquid-glass");
    await expect(page.getByRole("heading", { level: 1, name: "Verre et liquid glass" })).toBeVisible();
    await expect(page.getByTestId("imported-category-aicanvas")).toContainText(String(meta.items.filter((i) => i.category === "verre").length));
    await page.goto("/catalogue/animations/animations-de-texte?categorie=aicanvas");
    await expect(page.getByTestId("imported-category-aicanvas")).toBeVisible();
    await expect(page.getByTestId("imported-card").first()).toBeVisible();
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

test.describe("Andromeda Legacy design system", () => {
  test("lists its components and its four templates, under Composants", async ({ page }) => {
    await page.goto(SYSTEM);
    await expect(page.getByRole("heading", { level: 1, name: "Andromeda Legacy" })).toBeVisible();
    for (const c of andromeda.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Andromeda Legacy/ });
    await expect(link).toContainText(String(andromeda.count));
  });

  test("a component preview is its own demo, with the system's sample data", async ({ page }) => {
    await page.goto(`${SYSTEM}?categorie=affichage`);
    const tile = page.locator('[data-slug="stat-tile"] [data-testid=imported-preview]');
    await tile.scrollIntoViewIfNeeded();
    await expect(tile).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(tile).toContainText("Throughput");
  });

  test("a template page renders the whole screen with neutral names", async ({ page }) => {
    await page.goto(`${SYSTEM}/mission-control`);
    await expect(page.getByRole("heading", { level: 1, name: "Modèle : centre de contrôle de mission" })).toBeVisible();
    await expect(page.getByText("@dahomey/andromeda-mission-control").first()).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${SYSTEM}?categorie=modeles`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
