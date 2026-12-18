import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/affectui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/affectui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("affectUI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "affectUI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^affectUI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("the e-mail draft works: switching the tone rewrites the e-mail", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=composants`);
    const preview = page.locator('[data-slug="email-draft"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("Atlantique Fret");
    const before = await preview.locator(".ui-ed").innerText();
    await preview.getByRole("button", { name: "Formal" }).click();
    await expect.poll(async () => preview.locator(".ui-ed").innerText()).not.toBe(before);
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/tab-overload`);
    await expect(page.getByRole("heading", { level: 1, name: "Trop d'onglets ouverts" })).toBeVisible();
    await expect(page.getByText("@dahomey/affectui-tab-overload").first()).toBeVisible();
  });

  test("its illustrations are also filed by usage: Illustrations › Illustrations d'interface", async ({ page }) => {
    await page.goto("/catalogue/illustrations/illustrations-d-interface?categorie=affectui");
    await expect(page.getByTestId("imported-category-affectui")).toContainText(String(meta.items.filter((i) => i.usage === "il-interface").length));
    await expect(page.locator('[data-slug="ghosted-chat"]')).toBeVisible();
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
