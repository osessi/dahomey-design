import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/reactaria/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/react-aria";

async function axeViolations(page: Page, { previews = false } = {}) {
  await page.evaluate(axeSource);
  return page.evaluate(async (withPreviews) => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The page around the previews is ours; the previews themselves are checked too, React Aria's code being accessible by design.
    const { violations } = await axe.run(withPreviews ? document : { exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  }, previews);
}

const preview = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] [data-testid=imported-preview]`);

test.describe("React Aria catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "React Aria" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^React Aria/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("Apache-2.0");
  });

  test("the range calendar switches calendar system with the locale", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=dates`);
    const card = preview(page, "range-calendar");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await card.getByRole("button", { name: /Calendrier/ }).click();
    await page.getByRole("option", { name: "Hébraïque (hébreu)" }).click();
    // The month heading is written in Hebrew, in the Hebrew calendar.
    await expect(card.getByRole("heading").first()).toContainText(/[\u0590-\u05FF]/);
  });

  test("the fiscal calendar is a 4-5-4 calendar: December holds five weeks", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=dates`);
    const card = preview(page, "fiscal-calendar");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(card.getByRole("heading").first()).toContainText(/\d{4}/);
    await expect(card.getByRole("grid").locator("tbody tr")).toHaveCount(5);
  });

  test("the message field turns #tags and @mentions into tokens", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=formulaires`);
    const card = preview(page, "auto-token-field");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(card).toContainText("#mots-clés");
    await expect(card).toContainText("@mentions");
  });

  test("the swipeable tabs select a panel by its tab", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=navigation`);
    const card = preview(page, "swipeable-tabs");
    await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await card.getByRole("tab", { name: "Réglages" }).click();
    await expect(card.getByRole("tab", { name: "Réglages" })).toHaveAttribute("aria-selected", "true");
  });

  test("the photo library filters by album and by search", async ({ page }) => {
    await page.goto(`${ROUTE}/photo-library`);
    await expect(page.getByRole("heading", { level: 1, name: "Photothèque" })).toBeVisible();
    await expect(page.getByText("@dahomey/ra-photo-library").first()).toBeVisible();
    const app = page.locator(".rap-app").first();
    await expect(app.getByRole("grid", { name: "Photos" })).toBeVisible({ timeout: 30_000 });
    await app.getByRole("row", { name: "Favoris" }).click();
    await expect(app.getByRole("grid", { name: "Photos" }).getByRole("row")).toHaveCount(0);
    await app.getByRole("row", { name: "Toutes les photos" }).click();
    await app.getByRole("searchbox", { name: "Rechercher une photo" }).fill("kente");
    await expect(app.getByRole("grid", { name: "Photos" }).getByRole("row").first()).toBeVisible();
  });

  for (const setup of ["no View Transitions", "reduced motion"] as const) {
    test(`the photo library opens a photo and comes back without a transition (${setup})`, async ({ browser }) => {
      const context = await browser.newContext(setup === "reduced motion" ? { reducedMotion: "reduce" } : {});
      // Firefox and older Safari have no document.startViewTransition.
      if (setup === "no View Transitions") await context.addInitScript(() => delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition);
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`${ROUTE}/photo-library`);
      const app = page.locator(".rap-app").first();
      const grid = app.getByRole("grid", { name: "Photos" });
      await expect(grid).toBeVisible({ timeout: 30_000 });
      if (setup === "no View Transitions") expect(await page.evaluate(() => typeof document.startViewTransition)).toBe("undefined");
      await grid.getByRole("row").first().dblclick();
      const back = app.getByRole("button", { name: "Retour aux photos" });
      await expect(back).toBeVisible();
      await back.click();
      await expect(back).toBeHidden();
      await expect(grid).toBeVisible();
      expect(errors).toEqual([]);
      await context.close();
    });
  }

  test("its items are also filed by usage (Navigation › Onglets)", async ({ page }) => {
    await page.goto("/catalogue/navigation/onglets?categorie=reactaria");
    await expect(page.getByTestId("imported-category-reactaria")).toContainText("1");
    await expect(page.locator('[data-slug="swipeable-tabs"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, previews included (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(ROUTE);
        await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
        for (const item of meta.items) {
          const card = preview(page, item.slug);
          await card.scrollIntoViewIfNeeded();
          await expect(card).toHaveAttribute("data-ready", "", { timeout: 30_000 });
        }
        await page.waitForTimeout(500);
        expect(await axeViolations(page, { previews: true })).toEqual([]);
        await context.close();
      });
    }
  }
});
