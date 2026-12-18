import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/quill/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/quill";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Quill catalogue", () => {
  test("lists every item by sub-category with real counts and credits the author without a licence", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Quill" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Quill/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    // A single item: the sidebar shows no count beside the name.
    expect(meta.count).toBe(1);
    await expect(page.getByTestId("imported-credit").first()).toContainText("aucune licence");
  });

  test("a preview shows the suggestion open beside its passage, in French", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=ia`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "ia").length);
    const preview = page.locator('[data-slug="ai-popover"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.getByText("Réécriture : plus court")).toBeVisible({ timeout: 15_000 });
    await expect(preview.getByRole("button", { name: "Remplacer" })).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/ai-popover`);
    await expect(page.getByRole("heading", { level: 1, name: "Suggestion d'IA sur un passage" })).toBeVisible();
    await expect(page.getByText("@dahomey/quill-ai-popover").first()).toBeVisible();
  });

  test("its item is also filed by usage: the suggestion under IA › Artefacts et génération", async ({ page }) => {
    await page.goto("/catalogue/ia/artefacts-et-generation?categorie=quill");
    await expect(page.getByTestId("imported-category-quill")).toContainText(String(meta.items.filter((i) => i.usage === "ia-artefacts").length));
    await expect(page.locator('[data-slug="ai-popover"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=ia`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
