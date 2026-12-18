import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/karaui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/karaui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("karaUI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "karaUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^karaUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is karaUI's own scene with neutral sample content", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=blocs-app`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "blocs-app").length);
    const inbox = page.locator('[data-slug="inbox-app"] [data-testid=imported-preview]');
    await expect(inbox).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(inbox).toContainText("Aïcha Bello");
    await expect(inbox).not.toContainText("Maya Chen");
  });

  test("previews are interactive: the month picker selects a month", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=dates`);
    const preview = page.locator('[data-slug="month-picker"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("button", { name: /March|Mar/ }).first().click();
    await expect(preview).toContainText(/March 2026/);
  });

  test("an item page shows its French title, its install command and its preview file", async ({ page }) => {
    await page.goto(`${ROUTE}/invoice`);
    await expect(page.getByRole("heading", { level: 1, name: "Facture imprimable" })).toBeVisible();
    await expect(page.getByText("@dahomey/karaui-invoice").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("previews/blocks/invoice.preview.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/karaui/previews/blocks/invoice.preview.tsx");
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=dates`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
