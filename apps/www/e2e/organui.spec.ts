import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/organui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/organui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("OrganUI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "OrganUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^OrganUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a preview shows OrganUI's fictional sample content", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=ia`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "ia").length);
    const note = page.locator('[data-slug="ai-note"] [data-testid=imported-preview]');
    await note.scrollIntoViewIfNeeded();
    await expect(note).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(note).toContainText("Subjective");
  });

  test("previews are interactive: picking a body region selects it", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=clinique`);
    const preview = page.locator('[data-slug="body-map"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("1 region selected");
    await preview.getByRole("button", { name: /Clear all/ }).click();
    await expect(preview).not.toContainText("1 region selected");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/ecg-trace`);
    await expect(page.getByRole("heading", { level: 1, name: "Tracé ECG en direct" })).toBeVisible();
    await expect(page.getByText("@dahomey/organui-ecg-trace").first()).toBeVisible();
  });

  test("its clinical items are filed by usage under Composants › Santé › Santé et clinique", async ({ page }) => {
    await page.goto("/catalogue/sante/sante-et-clinique?categorie=organui");
    await expect(page.getByRole("heading", { level: 1, name: "Santé et clinique" })).toBeVisible();
    await expect(page.getByTestId("imported-category-organui")).toContainText(String(meta.items.filter((i) => i.usage === "sante-clinique").length));
    await expect(page.locator('[data-slug="dermatome-map"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=clinique`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
