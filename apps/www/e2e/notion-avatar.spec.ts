import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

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

test.describe("Notion Avatar in Avatars › Style Notion", () => {
  test("the Style Notion category lists the composer, the maker and the eleven parts", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=notion`);
    for (const slug of ["notion-avatar", "notion-avatar-maker", "notion-avatar-hair", "notion-avatar-festival"])
      await expect(page.locator(`[data-slug="${slug}"] [data-testid=imported-preview] svg`).first()).toBeAttached({ timeout: 30_000 });
    await expect(page.locator('[data-slug^="notion-avatar"]')).toHaveCount(13);
  });

  test("the maker draws the piece that is picked", async ({ page }) => {
    await page.goto(`${ROUTE}/notion-avatar-maker`);
    const avatar = page.getByRole("img", { name: "Ton avatar" });
    await expect(avatar).toBeVisible({ timeout: 30_000 });
    const before = await avatar.innerHTML();
    await page.getByRole("button", { name: "Lunettes", exact: true }).click();
    await page.getByRole("button", { name: "Lunettes 5" }).click();
    await expect.poll(() => avatar.innerHTML()).not.toBe(before);
  });

  test("Notion Avatar pages credit Notion Avatar Maker only, DiceBear pages DiceBear only", async ({ page }) => {
    for (const slug of ["notion-avatar-maker", "notion-avatar-hair"]) {
      await page.goto(`${ROUTE}/${slug}`);
      const licence = page.locator("#licence");
      await expect(licence).toContainText("Notion Avatar Maker");
      await expect(licence).toContainText("CC0 1.0");
      await expect(licence).not.toContainText("DiceBear");
      await expect(licence).not.toContainText("Körner");
    }
    await page.goto(`${ROUTE}/notionists`);
    await expect(page.locator("#licence")).toContainText("DiceBear");
    await expect(page.locator("#licence")).not.toContainText("Notion Avatar Maker");
  });

  test("a part's page shows every piece", async ({ page }) => {
    await page.goto(`${ROUTE}/notion-avatar-hair`);
    await expect(page.locator("main [data-testid=imported-preview] svg filter")).toHaveCount(58, { timeout: 30_000 });
  });

  for (const mode of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`the maker page has no axe violations (${mode}, ${width}px)`, async ({ page }) => {
        await page.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${ROUTE}/notion-avatar-maker`);
        await expect(page.getByRole("img", { name: "Ton avatar" })).toBeVisible({ timeout: 30_000 });
        expect(await axeViolations(page)).toEqual([]);
      });
});
