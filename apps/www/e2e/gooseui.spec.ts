import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/gooseui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/gooseui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("GooseUI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "GooseUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^GooseUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is the scene of GooseUI's docs", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=medias`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "medias").length);
    const synced = page.locator('[data-slug="video-synced-steps"] [data-testid=imported-preview]');
    await expect(synced).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(synced).toContainText("The lake village");
  });

  test("previews are interactive: the menu button turns into a cross", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=navigation`);
    const preview = page.locator('[data-slug="burger-button"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    // Without JavaScript the toggle is a visually hidden checkbox in a label.
    const toggle = preview.getByRole("checkbox").first();
    await expect(toggle).not.toBeChecked();
    await toggle.check({ force: true });
    await expect(toggle).toBeChecked();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/scratch-card`);
    await expect(page.getByRole("heading", { level: 1, name: "Carte à gratter" })).toBeVisible();
    await expect(page.getByText("@dahomey/gooseui-scratch-card").first()).toBeVisible();
  });

  test("its items are also filed by usage: the video players under Médias", async ({ page }) => {
    await page.goto("/catalogue/medias/lecteurs-audio-et-video?categorie=gooseui");
    await expect(page.getByRole("heading", { level: 1, name: "Lecteurs audio et vidéo" })).toBeVisible();
    await expect(page.getByTestId("imported-category-gooseui")).toContainText(String(meta.items.filter((i) => i.usage === "m-lecteurs").length));
    await expect(page.locator('[data-slug="story-player"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=retours`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
