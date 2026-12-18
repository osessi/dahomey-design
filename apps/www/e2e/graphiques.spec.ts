import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { CHART_ITEMS } from "../lib/charts/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** Scrolls through the page so every chart plays its entrance. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.evaluate(() => window.scrollTo(0, 0));
}

test.use({ locale: "fr-FR" });

test.describe("Graphiques", () => {
  test("sidebar: Graphiques Dahomey under « Par source », lit, with the real count", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/graphiques");
    const group = page.getByTestId("nav-group-par-source");
    await expect(group.locator('[aria-current="page"]')).toHaveText(new RegExp(`^Graphiques Dahomey\\s*${CHART_ITEMS.length}`));
  });

  test("the catalogue shows the dashboard and every section with its count", async ({ page }) => {
    await page.goto("/graphiques");
    await expect(page.getByTestId("chart-dashboard")).toBeVisible();
    for (const s of ["Courbes", "Barres", "Circulaires", "Indicateurs", "Avancés"]) await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^${s}`) })).toBeVisible();
    await expect(page.getByRole("link", { name: /@dahomey\// })).toHaveCount(CHART_ITEMS.length);
  });

  test("every item page renders its demo and its install command", async ({ page }) => {
    for (const item of CHART_ITEMS) {
      await page.goto(`/graphiques/${item.slug}`);
      await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
      await expect(page.getByTestId("chart-install")).toContainText(item.slug);
      await expect(page.getByTestId("chart-preview").locator("[data-slot]").first()).toBeAttached();
    }
  });

  test("a chart draws on entering the view, shows its tooltip on hover and walks with the keyboard", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/graphiques/chart-area");
    const plot = page.getByTestId("chart-preview").getByRole("group", { name: /Visites par jour/ });
    await expect(plot.locator("svg path").first()).toBeVisible();
    const box = (await plot.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await expect(plot.locator("[data-slot=chart-tooltip]")).toContainText("nov.");
    await plot.focus();
    await page.keyboard.press("Home");
    await expect(plot.locator("[data-slot=chart-tooltip]")).toContainText("1 nov.");
    await expect(plot).toContainText(/1 nov\. : Novembre \d/);
  });

  test("item pages keep the install commands inside their column (charts and agenda)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const path of ["/graphiques/sankey", "/agenda/booking"]) {
      await page.goto(path);
      for (const id of ["installer", "utiliser"]) {
        const { scroll, width } = await page.locator(`section[aria-labelledby="${id}"]`).evaluate((el) => ({ scroll: el.scrollWidth, width: el.clientWidth }));
        expect(scroll, `${path} ${id}`).toBeLessThanOrEqual(width + 1);
      }
    }
  });

  test("the risk matrix opens the risks of a cell and switches view", async ({ page }) => {
    await page.goto("/graphiques/risk-matrix");
    const preview = page.getByTestId("chart-preview");
    await preview.getByRole("button", { name: /^2 risques, vraisemblance 3, impact 5/ }).click();
    await expect(preview.getByText("Rançongiciel")).toBeVisible();
    await preview.getByRole("radio", { name: "Net" }).click();
    await expect(preview.getByRole("radio", { name: "Net" })).toHaveAttribute("aria-checked", "true");
  });

  for (const scheme of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
        const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, locale: "fr-FR" });
        const page = await ctx.newPage();
        for (const path of ["/graphiques", "/graphiques/sankey", "/graphiques/heatmap", "/graphiques/risk-matrix"]) {
          await page.goto(path);
          await scrollThrough(page);
          expect(await axeViolations(page), path).toEqual([]);
        }
        await ctx.close();
      });
});
