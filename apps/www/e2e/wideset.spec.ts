import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/wideset/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/wideset";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party screens shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Wideset catalogue", () => {
  test("lists every screen by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Wideset" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Wideset/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("Apache-2.0");
  });

  test("a sub-category filters the list, and a screen shows Wideset's sample content", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=contenus`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "contenus").length);
    const lesson = page.locator('[data-slug="lesson"] [data-testid=imported-preview]');
    await lesson.scrollIntoViewIfNeeded();
    await expect(lesson).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(lesson).toContainText("Preparing for a discovery call");
  });

  test("a dialog opens inside its preview, and it works: choosing the selected rows updates the export button", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=fenetres`);
    const preview = page.locator('[data-slug="export-dialog"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    const dialog = preview.getByRole("dialog", { name: "Export customers" });
    await expect(dialog).toBeVisible();
    await dialog.getByText("The 3 selected").click();
    await expect(dialog.getByRole("button", { name: /^Export 3 customers/ })).toBeVisible();
    // The page is not locked by the dialog: the sidebar stays reachable.
    await expect(page.locator("#docs-sidebar")).not.toHaveAttribute("aria-hidden", "true");
  });

  test("an item page shows its French title and its install command", async ({ page }) => {
    await page.goto(`${ROUTE}/recording`);
    await expect(page.getByRole("heading", { level: 1, name: "Enregistrement d'un appel" })).toBeVisible();
    await expect(page.getByText("@dahomey/wideset-recording").first()).toBeVisible();
  });

  test("its screens are also filed by usage: the agent screens under Agents IA › Agents et pilotage", async ({ page }) => {
    await page.goto("/catalogue/ia/agents-et-pilotage?categorie=wideset");
    await expect(page.getByRole("heading", { level: 1, name: "Agents et pilotage" })).toBeVisible();
    await expect(page.getByTestId("imported-category-wideset")).toContainText(String(meta.items.filter((i) => i.usage === "ia-agents").length));
    await expect(page.locator('[data-slug="agent-code"]')).toBeVisible();
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=connexion`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
