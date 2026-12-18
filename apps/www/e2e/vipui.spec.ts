import { expect, test, type Page } from "@playwright/test";
import charts from "../lib/imported/vipcharts/meta.json";
import meta from "../lib/imported/vipui/meta.json";

const axePath = require.resolve("axe-core/axe.min.js");

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (c: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run(document.querySelector("main"));
    return result.violations.map((v) => `${v.id}: ${JSON.stringify(v.nodes.map((n) => n.target))}`);
  });
}

async function hydrated(page: Page, testId: string) {
  const el = page.getByTestId(testId).getByRole("button").first();
  await expect.poll(() => el.evaluate((node) => Object.keys(node).some((k) => k.startsWith("__reactProps")))).toBe(true);
}

test.describe("vip/ui catalogue", () => {
  test("lists its sub-categories, French titles included", async ({ page }) => {
    await page.goto("/collections/vip-ui");
    await expect(page.getByRole("heading", { level: 1, name: "vip/ui" })).toBeVisible();
    for (const category of meta.categories) await expect(page.getByRole("button", { name: new RegExp(`^${category.label}`) }).first()).toBeVisible();
  });

  test("the segmented control, rewritten on React Aria, moves its choice", async ({ page }) => {
    await page.goto("/collections/vip-ui/segmented-control");
    await expect(page.getByRole("heading", { level: 1, name: "Contrôle segmenté" })).toBeVisible();
    const list = page.getByRole("radio", { name: "List" }).first();
    await list.click({ force: true });
    await expect(list).toBeChecked();
    await expect(page.getByText("@dahomey/vip-segmented-control").first()).toBeVisible();
  });

  test("the image viewer opens a picture large and closes on Escape", async ({ page }) => {
    await page.goto("/collections/vip-ui/lightbox");
    await expect(page.getByRole("heading", { level: 1, name: "Visionneuse d'images" })).toBeVisible();
    await page.locator("[data-testid=imported-preview]").getByRole("button").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("the code check block takes six digits (zag pin input)", async ({ page }) => {
    await page.goto("/collections/vip-ui/verify-01");
    await expect(page.getByRole("heading", { level: 1, name: "Code de vérification" })).toBeVisible();
    const first = page.locator("[data-testid=imported-preview] input").first();
    await first.click();
    await page.keyboard.type("482109");
    await expect(page.locator("[data-testid=imported-preview] input").nth(5)).toHaveValue("9");
  });

  test("a block page renders its live page", async ({ page }) => {
    await page.goto("/collections/vip-ui/kanban-01");
    await expect(page.getByRole("heading", { level: 1, name: "Tableau kanban" })).toBeVisible();
    await expect(page.getByText("Sprint 14").first()).toBeVisible();
  });
});

test.describe("vip/ui charts", () => {
  test("sit under Graphiques and draw", async ({ page }) => {
    await page.goto("/collections/graphiques-vip");
    await expect(page.getByRole("heading", { level: 1, name: "Graphiques vip/ui" })).toBeVisible();
    for (const category of charts.categories) await expect(page.getByRole("button", { name: new RegExp(`^${category.label}`) }).first()).toBeVisible();
    await page.goto("/collections/graphiques-vip/chart-violin");
    await expect(page.getByRole("heading", { level: 1, name: "Violons" })).toBeVisible();
    await expect(page.locator("[data-testid=imported-preview] svg").first()).toBeVisible();
  });
});

test.describe("typography page", () => {
  test("shows every font on the visitor's own text and installs the chosen ones", async ({ page }) => {
    await page.goto("/docs/typographie");
    await hydrated(page, "font-tile-lora");
    await page.getByLabel("Ton texte").fill("Bonjour Cotonou");
    await expect(page.getByTestId("font-tile-lora")).toContainText("Bonjour Cotonou");
    await page.getByRole("button", { name: "Lora pour les titres" }).click();
    await expect(page.getByTestId("typography-install")).toContainText("@dahomey/font-lora");
    await page.getByRole("radio", { name: "Lecture" }).click();
    await expect(page.getByTestId("typography-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/typographie @dahomey/font-newsreader @dahomey/font-jetbrains-mono");
    await page.getByLabel("Ton paragraphe").fill("Mon paragraphe à moi.");
    await expect(page.getByTestId("typography-preview")).toContainText("Mon paragraphe à moi.");
  });
});

test.describe("colour scales", () => {
  test("pick a scale, see its steps and its install command", async ({ page }) => {
    await page.goto("/docs/themes");
    await hydrated(page, "color-scales");
    await page.getByTestId("scale-teal").click();
    await expect(page.getByTestId("scale-teal")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("scale-detail")).toContainText("Sarcelle");
    await expect(page.getByTestId("scale-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/echelle-teal");
  });
});

for (const scheme of ["dark", "light"] as const)
  for (const width of [1280, 390])
    test(`no axe violations on the typography page at ${width}px in ${scheme} mode`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
      await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), scheme);
      const page = await context.newPage();
      await page.goto("/docs/typographie");
      await hydrated(page, "font-tile-lora");
      expect(await axeViolations(page)).toEqual([]);
      await context.close();
    });

for (const path of ["/collections/vip-ui?categorie=formulaires", "/collections/vip-ui?categorie=tableaux", "/collections/graphiques-vip?categorie=distributions"])
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("[data-testid=imported-preview][data-ready]").first()).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    expect(await axeViolations(page)).toEqual([]);
  });
