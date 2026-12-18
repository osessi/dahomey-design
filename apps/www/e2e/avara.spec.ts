import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/avara/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/avara";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("Avara UI catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Avara UI" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Avara UI/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("the calendars have their own sub-category, each preview with its demo scene", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=calendriers`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "calendriers").length);
    const cash = page.locator('[data-slug="cash-calendar"] [data-testid=imported-preview]');
    await cash.scrollIntoViewIfNeeded();
    await expect(cash).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    // The scene's own data comes with the component.
    await expect(cash).toContainText("Cobalt Freight");
  });

  test("previews are interactive: the quantity stepper really counts", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=formulaires`);
    const preview = page.locator('[data-slug="quantity-stepper"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("1");
    await preview.getByRole("button", { name: "Increase" }).first().click();
    await expect(preview).toContainText("2");
  });

  test("an item page shows its French title, its install command and its demo file", async ({ page }) => {
    await page.goto(`${ROUTE}/agent-graph`);
    await expect(page.getByRole("heading", { level: 1, name: "Graphe d'agents" })).toBeVisible();
    await expect(page.getByText("@dahomey/avara-agent-graph").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("demos/agent-graph-demo.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/avara/demos/agent-graph-demo.tsx");
  });

  test("the animated texts are also filed by usage, under Animations › Animations de texte", async ({ page }) => {
    await page.goto("/catalogue/animations/animations-de-texte?categorie=avara");
    await expect(page.locator('[data-slug="circular-text"]')).toBeVisible();
  });

  test("the GSAP workspace renders live in Agents IA, with neutral sample content", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${ROUTE}?categorie=agents`);
    const preview = page.locator('[data-slug="ai-chat-workspace"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("Plan a two-week launch checklist");
    await expect(preview).not.toContainText(/Google|Slack|Notion|Maya Chen/);
    expect(errors).toEqual([]);
  });

  test("the conversation minimap previews with its paired chat, readable and interactive", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=agents`);
    const preview = page.locator('[data-slug="conversation-timeline"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(preview).toContainText("Can you help me set up auth?");
    await expect(preview).not.toContainText(/github/i);
  });

  for (const mode of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations around the previews (${mode}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        const page = await context.newPage();
        await page.goto(`${ROUTE}?categorie=calendriers`);
        await expect(page.getByTestId("imported-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await context.close();
      });
    }
  }
});
