import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import meta from "../lib/imported/assistantui/meta.json";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/collections/assistant-ui";

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // The previews are third-party scenes shown as live samples; the page around them is ours.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("assistant-ui catalogue", () => {
  test("lists every item by sub-category with real counts; the sidebar lists it under Composants", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "assistant-ui" })).toBeVisible();
    for (const c of meta.categories) await expect(page.getByTestId(`imported-category-${c.id}`)).toContainText(String(c.count));
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^assistant-ui/ });
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toContainText(String(meta.count));
    await expect(page.getByTestId("imported-credit").first()).toContainText("MIT");
  });

  test("a sub-category filters the list, and each preview is the source's scripted scene in French", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=messages`);
    await expect(page.getByTestId("imported-card")).toHaveCount(meta.items.filter((i) => i.category === "messages").length);
    const queue = page.locator('[data-slug="message-queue"] [data-testid=imported-preview]');
    await expect(queue).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await expect(queue).toContainText("Puis lance tous les tests");
  });

  test("previews are interactive: a permission is granted for this session", async ({ page }) => {
    await page.goto(`${ROUTE}?categorie=outils`);
    const preview = page.locator('[data-slug="permission-grant"] [data-testid=imported-preview]');
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("data-ready", "", { timeout: 30_000 });
    await preview.getByRole("button", { name: "Cette session" }).click();
    await expect(preview).toContainText("accordé · cette session");
  });

  test("an item page shows its French title, its install command and its scene file", async ({ page }) => {
    await page.goto(`${ROUTE}/message-queue`);
    await expect(page.getByRole("heading", { level: 1, name: "File des messages en attente" })).toBeVisible();
    await expect(page.getByText("@dahomey/assistantui-message-queue").first()).toBeVisible();
    await page.getByRole("tab", { name: "Code" }).click();
    await page.getByText("previews/message-queue.tsx", { exact: true }).first().click();
    await expect(page.getByTestId("imported-file-target")).toHaveText("components/dahomey/assistantui/previews/message-queue.tsx");
  });

  test("its items are also filed by usage: validation pieces under Agents IA › Validation humaine", async ({ page }) => {
    const validation = meta.items.filter((i) => (i as { usage?: string }).usage === "ia-validation");
    expect(validation.map((i) => i.slug).sort()).toEqual(["elicitation-form", "permission-grant", "question-flow", "recommendation-card"]);
    await page.goto("/catalogue/ia/validation-humaine?categorie=assistantui");
    await expect(page.getByRole("heading", { level: 1, name: "Validation humaine" })).toBeVisible();
    await expect(page.getByTestId("imported-category-assistantui")).toContainText(String(validation.length));
    await expect(page.locator('[data-slug="question-flow"]')).toBeVisible();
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
