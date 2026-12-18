import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/dicebear/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/avatars-illustres";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run();
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** The computed fill of the ground of the first avatar a card shows. */
const groundFill = (page: Page, slug: string) =>
  page.locator(`[data-slug="${slug}"] [data-testid=imported-preview] svg rect[style*=fill]`).first().evaluate((el) => getComputedStyle(el).fill);

test.describe("avatars illustrés page", () => {
  test("lists every style by sub-category with real counts; the sidebar lists it under Avatars", async ({ page }) => {
    // The whole sheet: the overview shows ten items per category.
    await page.goto(`${ROUTE}?planche`);
    await expect(page.getByRole("heading", { level: 1, name: "Avatars illustrés" })).toBeVisible();
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.count);
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const group = page.locator("#docs-sidebar").getByTestId("nav-group-par-source");
    const link = group.getByRole("link", { name: /^Avatars illustrés/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("CC0 1.0");
  });

  test("every style draws its avatar, and a sub-category filters the list", async ({ page }) => {
    await page.goto(`${ROUTE}?planche`);
    for (const item of meta.items) await expect(page.locator(`[data-slug="${item.slug}"] [data-testid=imported-preview] svg`).first()).toBeVisible({ timeout: 30_000 });
    await page.getByTestId("imported-category-notion").click();
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "notion").length);
    await expect(page).toHaveURL(/categorie=notion/);
  });

  test("the ground follows the theme preset", async ({ page }) => {
    await page.goto(`${ROUTE}?planche`);
    await expect(page.locator('[data-slug="notionists"] svg rect').first()).toBeAttached({ timeout: 30_000 });
    const laterite = await groundFill(page, "notionists");
    await page.evaluate(() => localStorage.setItem("dahomey:preset", "kente"));
    await page.reload();
    await expect(page.locator('[data-slug="notionists"] svg rect').first()).toBeAttached({ timeout: 30_000 });
    await expect.poll(() => groundFill(page, "notionists")).not.toBe(laterite);
  });

  test("the voxel previews really move, unless motion is reduced", async ({ page, browser }) => {
    const animated = (p: Page) =>
      p.locator('[data-slug="voxel-bot"] [data-testid=imported-preview] svg').first().evaluate((svg) => [...svg.querySelectorAll("*")].some((el) => getComputedStyle(el).animationName !== "none"));
    await page.goto(`${ROUTE}?planche`);
    await expect(page.locator('[data-slug="voxel-bot"] svg').first()).toBeAttached({ timeout: 30_000 });
    expect(await animated(page)).toBe(true);
    const reduced = await browser.newContext({ reducedMotion: "reduce" });
    const still = await reduced.newPage();
    await still.goto(`${ROUTE}?planche`);
    await expect(still.locator('[data-slug="voxel-bot"] svg').first()).toBeAttached({ timeout: 30_000 });
    expect(await animated(still)).toBe(false);
    await reduced.close();
  });

  test("an item page shows the avatar, its install command and the artwork's licence", async ({ page }) => {
    await page.goto(`${ROUTE}/notionists`);
    await expect(page.getByRole("heading", { level: 1, name: "Notionists" })).toBeVisible();
    await expect(page.getByText("Illustrations de Zoish, CC0 1.0.")).toBeVisible();
    await expect(page.getByText("@dahomey/dicebear-notionists").first()).toBeVisible();
    await expect(page.locator("main svg rect").first()).toBeAttached({ timeout: 30_000 });
  });

  for (const mode of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`has no axe violations (${mode}, ${width}px)`, async ({ page }) => {
        await page.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(ROUTE);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        await expect(page.locator("[data-testid=imported-preview] svg").first()).toBeAttached({ timeout: 30_000 });
        expect(await axeViolations(page)).toEqual([]);
      });
});
