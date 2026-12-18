import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/mdxcn/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/mdxcn";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run(document);
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("mdxcn catalogue", () => {
  test("lists every component by sub-category with real counts; the sidebar lists it under Par source", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "mdxcn" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^mdxcn/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a changelog reads its Markdown list, in French, framed in the theme's accent (brought towards the ink for contrast)", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=contenu`);
    const card = preview(page, "changelog");
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(card).toContainText("ajouté", { timeout: 10_000 });
    await expect(card).toContainText("corrigé");
    const accent = await card.locator(".text-graph-accent").first().evaluate((el) => getComputedStyle(el).color);
    const primary = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "color-mix(in oklab, var(--primary) 72%, var(--foreground))";
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(accent).toBe(primary);
  });

  test("the timer counts in real time", async ({ page }) => {
    await page.goto(`${ROUTE}/graph-timer`);
    await expect(page.getByRole("heading", { level: 1, name: "Chronomètre" })).toBeVisible();
    const clock = page.locator("[data-testid=imported-preview]").first();
    await expect(clock).toContainText(/\d+ j \d\d:\d\d:\d\d/, { timeout: 30_000 });
    const first = await clock.innerText();
    await page.waitForTimeout(1500);
    expect(await clock.innerText()).not.toBe(first);
  });

  test("its items are also filed by usage (Navigation › Arborescences)", async ({ page }) => {
    await page.goto("/catalogue/navigation/arborescences?categorie=mdxcn");
    await expect(page.getByTestId("imported-category-mdxcn")).toContainText("1");
    await expect(page.locator('[data-slug="graph-tree"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, previews included (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?planche`);
        await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
        await expect(page.locator("[data-testid=imported-preview][data-ready]")).toHaveCount(meta.count, { timeout: 60_000 });
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        await page.setViewportSize({ width, height: Math.min(height, 16000) });
        await page.waitForTimeout(1500);
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
