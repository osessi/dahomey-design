import { expect, test } from "@playwright/test";
import meta from "../lib/imported/knowns/meta.json";

test.describe("Knowns catalogue", () => {
  test("lists every imported item and its sub-categories", async ({ page }) => {
    await page.goto("/collections/knowns");
    await expect(page.getByRole("heading", { level: 1, name: "Knowns" })).toBeVisible();
    for (const category of meta.categories) await expect(page.getByRole("button", { name: new RegExp(`^${category.label}`) }).first()).toBeVisible();
  });

  test("a live agent demo renders inside its card", async ({ page }) => {
    await page.goto("/collections/knowns?categorie=traces");
    const preview = page.locator('[data-testid="imported-card"][data-slug="approval-prompt"]').getByTestId("imported-preview");
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready");
    await expect(preview.getByText("Publier la note dans #produit")).toBeVisible();
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto("/collections/knowns/trace-waterfall");
    await expect(page.getByRole("heading", { level: 1, name: "Trace en cascade" })).toBeVisible();
    await expect(page.getByText("@dahomey/knowns-trace-waterfall").first()).toBeVisible();
  });

  test("the backgrounds family gathers Knowns and Glint", async ({ page }) => {
    await page.goto("/collections/arriere-plans");
    await expect(page.getByRole("heading", { level: 1, name: "Arrière-plans" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Knowns UI/ })).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violation, ${mode}, ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        // Previews animate in (fades, streamed text): axe reads the settled frame.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        await page.goto("/collections/knowns?categorie=chat");
        await expect(page.locator("[data-testid=imported-preview][data-ready]").first()).toBeVisible();
        await page.waitForTimeout(2500);
        await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
        const violations = await page.evaluate(async () => {
          // @ts-expect-error injected by addScriptTag
          const result = await window.axe.run({ include: ["main"] });
          return result.violations.map((v: { id: string; nodes: unknown[] }) => `${v.id} (${v.nodes.length})`);
        });
        expect(violations).toEqual([]);
      });
    }
  }
});
