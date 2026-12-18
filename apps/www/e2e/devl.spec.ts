import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/devl/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/devl";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("devl catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "devl" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByTestId("nav-group-par-source").getByRole("link", { name: /^devl/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is the item's own demo scene", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=illus-personnages`);
    const cards = page.getByTestId("imported-card");
    await expect(cards).toHaveCount(meta.items.filter((i) => i.category === "illus-personnages").length);
    const bot = page.locator('[data-slug="desk-bot"] [data-testid=imported-preview]');
    await expect(bot).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    // The demo's own copy comes with the art.
    await expect(bot).toContainText("Pip is keeping you company");
  });

  test("previews are interactive: a liquid switch really toggles", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=liquides`);
    const preview = page.locator('[data-slug="liquid-switch"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const toggle = preview.getByRole("switch").first();
    const before = await toggle.getAttribute("aria-checked");
    await toggle.click();
    await expect(toggle).not.toHaveAttribute("aria-checked", before ?? "");
  });

  test("an item page shows its French title, its install command and its demo file", async ({ page }) => {
    await page.goto(`${ROUTE}/access-pass`);
    await expect(page.getByRole("heading", { level: 1, name: "Laissez-passer d'accès pour un agent" })).toBeVisible();
    await expect(page.getByText("@dahomey/devl-access-pass").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("access-pass/demo.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/devl/access-pass/demo.tsx");
  });

  test("the motion pieces are also filed by usage, under Animations › Effets animés", async ({ page }) => {
    await page.goto("/catalogue/animations/effets-animes?categorie=devl");
    await expect(page.getByRole("heading", { level: 1, name: "Effets animés" })).toBeVisible();
    await expect(page.getByTestId("imported-category-devl")).toBeVisible();
    await expect(page.getByTestId("imported-card").first()).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=agents`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
