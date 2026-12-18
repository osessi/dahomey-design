import { expect, test } from "@playwright/test";
import meta from "../lib/imported/watermelon/meta.json";

test.describe("Watermelon catalogue", () => {
  test("lists every imported item and its sub-categories", async ({ page }) => {
    await page.goto("/collections/watermelon");
    await expect(page.getByRole("heading", { level: 1, name: "Watermelon" })).toBeVisible();
    for (const category of meta.categories) await expect(page.getByRole("button", { name: new RegExp(`^${category.label}`) }).first()).toBeVisible();
  });

  test("an open menu stays inside its own preview card", async ({ page }) => {
    await page.goto("/collections/watermelon?categorie=menus");
    const card = page.locator('[data-testid="imported-card"][data-slug="dropdown-menu-1"]');
    const preview = card.getByTestId("imported-preview");
    const panel = preview.locator('[data-slot="dropdown-menu-content"]');
    await expect(panel).toBeVisible();
    const [box, inner] = [await preview.boundingBox(), await panel.boundingBox()];
    expect(box && inner).toBeTruthy();
    expect(inner!.x).toBeGreaterThanOrEqual(box!.x);
    expect(inner!.y).toBeGreaterThanOrEqual(box!.y);
    expect(inner!.x + inner!.width).toBeLessThanOrEqual(box!.x + box!.width);
    expect(inner!.y + inner!.height).toBeLessThanOrEqual(box!.y + box!.height);
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto("/collections/watermelon/button-15");
    await expect(page.getByRole("heading", { level: 1, name: "Bouton copier l'URL" })).toBeVisible();
    await expect(page.getByText("@dahomey/wm-button-15").first()).toBeVisible();
  });
});
