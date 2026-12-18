import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/beui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/beui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("beUI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "beUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^beUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is beUI's own scene", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=medias`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "medias").length);
    const shelf = page.locator('[data-slug="bookshelf"] [data-testid=imported-preview]');
    await expect(shelf).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    // The scene's own copy comes with the component.
    await expect(shelf).toContainText("La Maison des vents");
  });

  test("previews are interactive: the adaptive stepper really counts", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=formulaires`);
    const preview = page.locator('[data-slug="adaptive-stepper"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("2");
    await preview.getByRole("button", { name: /increase|increment|plus|\+/i }).first().click();
    await expect(preview).toContainText("3");
  });

  test("an item page shows its French title, its install command and its preview file", async ({ page }) => {
    await page.goto(`${ROUTE}/bookshelf`);
    await expect(page.getByRole("heading", { level: 1, name: "Étagère de livres" })).toBeVisible();
    await expect(page.getByText("@dahomey/beui-bookshelf").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("previews/motion/bookshelf.preview.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/beui/previews/motion/bookshelf.preview.tsx");
  });

  test("the motion pieces are also filed by usage, under Animations › Animations de texte", async ({ page }) => {
    await page.goto("/catalogue/animations/animations-de-texte?categorie=beui");
    await expect(page.getByRole("heading", { level: 1, name: "Animations de texte" })).toBeVisible();
    await expect(page.getByTestId("imported-category-beui")).toBeVisible();
    await expect(page.getByTestId("imported-card").first()).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=micro`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
