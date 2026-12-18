import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const sidebar = (page: Page) => page.locator("#docs-sidebar");

test.describe("sidebar by usage", () => {
  test("a sub-section page gathers its items from every collection, with the sidebar's count", async ({ page }) => {
    await page.goto("/catalogue/blocs/tarifs");
    await expect(page.getByRole("heading", { level: 1, name: "Tarifs" })).toBeVisible();
    const row = sidebar(page).getByTestId("nav-group-blocs").locator('[aria-current="page"]');
    await expect(row).toHaveText(/^Tarifs\s*\d+/);
    const count = Number((await row.textContent())!.replace(/\D/g, ""));
    await expect(page.getByTestId("imported-count")).toHaveText(`${count} résultats`);
    await expect(page.getByTestId("imported-card").first()).toBeVisible();
    // Each item keeps its own page under its source.
    await expect(page.getByTestId("imported-card").first().getByRole("link").first()).toHaveAttribute("href", /^\/collections\/[^/]+\/[^/]+$/);
  });

  test("Dahomey's own items join their sub-section and link to their page", async ({ page }) => {
    await page.goto("/catalogue/formulaires/interrupteurs-et-bascules");
    const house = page.getByTestId("usage-house-card");
    await expect(house.first()).toBeVisible();
    await expect(house.getByRole("link", { name: /Switch/ })).toHaveAttribute("href", "/docs/components/switch");
  });

  for (const [from, to] of [
    ["/collections/effets-ascii", "/catalogue/animations/effets-ascii"],
    ["/collections/effets-animes", "/catalogue/animations/effets-animes"],
    ["/collections/animations-de-texte", "/catalogue/animations/animations-de-texte"],
    ["/collections/arriere-plans", "/catalogue/animations/arriere-plans-animes"],
  ]) {
    test(`the old family page ${from} redirects for good`, async ({ request, page }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(to);
      await page.goto(from);
      await expect(page).toHaveURL(new RegExp(`${to}$`));
    });
  }

  test("a library row opens its catalogue filtered, and lights up", async ({ page }) => {
    await page.goto("/isometriques?theme=afrique");
    const row = sidebar(page).getByTestId("nav-group-illustrations").locator('[aria-current="page"]');
    await expect(row).toHaveText(/^Iso · Afrique\s*\d+/);
    const count = Number((await row.textContent())!.replace(/\D/g, ""));
    await expect(page.getByTestId("iso-card")).toHaveCount(count);
  });

  test("the switcher narrows the sidebar to one universe", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/docs");
    await sidebar(page).getByRole("button", { name: /^Tout/ }).click();
    await page.getByRole("menuitemradio", { name: /^Composants/ }).click();
    await expect(sidebar(page).getByTestId("nav-group-formulaires")).toBeVisible();
    await expect(sidebar(page).getByTestId("nav-group-blocs")).toHaveCount(0);
    await expect(sidebar(page).getByTestId("nav-group-par-source")).toHaveCount(0);
  });

  test("the collections stay reachable under « Par source »", async ({ page }) => {
    await page.goto("/collections/glint");
    await expect(sidebar(page).getByTestId("nav-group-par-source").locator('[aria-current="page"]')).toHaveText(/^Glint/);
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations on a usage page (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto("/catalogue/formulaires/interrupteurs-et-bascules");
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
        if (width < 1024) {
          await page.getByRole("button", { name: "Ouvrir le menu" }).click();
          await expect(page.locator("#docs-sidebar")).toHaveAttribute("data-open", "");
        }
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
