import { expect, test, type Page } from "@playwright/test";
import { DIAGRAM_COUNT } from "../lib/diagrams/count";
import { DIAGRAM_META } from "../lib/diagrams/meta";

const axePath = require.resolve("axe-core/axe.min.js");

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const cards = (page: Page) => page.getByTestId("dg-card");

test.describe("diagrams catalogue", () => {
  test("shows every diagram, counted by family, and filters", async ({ page }) => {
    await page.goto("/diagrammes");
    await expect(page.getByRole("heading", { level: 1, name: "Diagrammes" })).toBeVisible();
    await expect(cards(page)).toHaveCount(DIAGRAM_COUNT);
    const side = page.getByTestId("collection-panel");
    await expect(side.getByTestId("dg-family-all")).toContainText(String(DIAGRAM_COUNT));
    const ia = DIAGRAM_META.filter((d) => d.family === "ia").length;
    await side.getByTestId("dg-family-ia").click();
    await expect(cards(page)).toHaveCount(ia);
    await side.getByTestId("dg-family-all").click();
    await page.getByPlaceholder(/Rechercher : agent/).fill("canari");
    await expect(page.locator('[data-slug="canary"]')).toBeVisible();
    await expect(page.locator('[data-slug="agent-loop"]')).toHaveCount(0);
  });

  test("diagrams draw in, then packets travel and the scenario runs", async ({ page }) => {
    await page.goto("/diagrammes");
    const card = page.locator('[data-slug="agent-loop"] [data-phase]');
    await expect(card).toHaveAttribute("data-phase", "live", { timeout: 10_000 });
    const packet = card.locator('svg[data-layout="wide"] [data-packet]').first();
    const first = await packet.getAttribute("cx");
    await expect.poll(() => packet.getAttribute("cx")).not.toBe(first);
    await expect.poll(() => card.getAttribute("data-step"), { timeout: 10_000 }).not.toBe("-1");
  });

  test("hovering a node lights its neighbourhood and dims the rest", async ({ page }) => {
    await page.goto("/diagrammes/rag-pipeline");
    const svg = page.getByTestId("dg-stage").locator('svg[data-layout="wide"]');
    await expect(page.getByTestId("dg-stage").locator("[data-phase]")).toHaveAttribute("data-phase", "live", { timeout: 10_000 });
    await svg.locator('[data-node="search"]').hover();
    await expect(svg.locator('[data-node="search"]')).toHaveAttribute("data-state", "active");
    await expect(svg.locator('[data-node="index"]')).toHaveAttribute("data-state", "near");
    await expect(svg.locator('[data-node="docs"]')).toHaveAttribute("data-state", "dim");
  });

  test("under reduced motion the diagrams stay still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/diagrammes");
    const card = page.locator('[data-slug="agent-loop"] [data-phase]');
    await page.waitForTimeout(1500);
    await expect(card).toHaveAttribute("data-phase", "static");
    await expect(card.locator("[data-packet]")).toHaveCount(0);
    await expect(card).toHaveAttribute("data-step", "-1");
  });

  test("the docs sidebar links to the catalogue with its real count", async ({ page }) => {
    await page.goto("/docs");
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /Diagrammes/ });
    await expect(link).toContainText(String(DIAGRAM_COUNT));
    await link.click();
    await expect(page).toHaveURL(/\/diagrammes$/, { timeout: 15_000 });
  });
});

test.describe("diagram page", () => {
  test("plays the scenario step by step with captions, and zooms", async ({ page }) => {
    await page.goto("/diagrammes/agent-loop");
    const stage = page.getByTestId("dg-stage");
    await stage.getByRole("button", { name: "Jouer le scénario", exact: true }).click();
    await expect(stage.locator("[data-diagram-caption]")).toContainText("1/6");
    await expect(stage.locator("[data-diagram-caption]")).toContainText("2/6", { timeout: 4000 });
    await stage.getByRole("button", { name: "Pause", exact: true }).click();
    const svg = stage.locator('svg[data-layout="wide"]');
    const fit = await svg.getAttribute("viewBox");
    await stage.getByRole("button", { name: "Zoomer", exact: true }).click();
    await expect(svg).not.toHaveAttribute("viewBox", fit!);
    await stage.getByRole("button", { name: "Ajuster", exact: true }).click();
    await expect(svg).toHaveAttribute("viewBox", fit!);
  });

  test("edits the data live, says what is wrong, and resets", async ({ page }) => {
    await page.goto("/diagrammes/agent-loop");
    const editor = page.getByTestId("code-editor");
    await expect(editor).toBeVisible();
    await editor.click();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.insertText(
      JSON.stringify({ title: "Essai", summary: "Deux nœuds.", grid: { cols: 2, rows: 1 }, nodes: [{ id: "a", label: "Alpha", at: [0, 0] }, { id: "b", label: "Bêta", at: [1, 0] }], edges: [{ from: "a", to: "b" }] }),
    );
    const svg = page.getByTestId("dg-stage").locator('svg[data-layout="wide"]');
    await expect(svg).toHaveAttribute("aria-label", "Essai. Deux nœuds.");
    await expect(svg.locator("[data-node]")).toHaveCount(2);

    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.insertText('{"title": "x"');
    await expect(page.getByTestId("dg-error")).toContainText("JSON invalide");
    await expect(svg.locator("[data-node]")).toHaveCount(2);

    await page.getByRole("button", { name: "Réinitialiser" }).click();
    await expect(svg.locator('[data-node="agent"]')).toHaveCount(1);
  });

  test("copies React, the SVG and the install command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/diagrammes/agent-loop");
    await expect(page.getByTestId("dg-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/diagram-agent-loop");
    await expect(page.getByTestId("dg-install-url")).toHaveText(/^pnpm dlx shadcn@latest add https:\/\/.+\/r\/diagram-agent-loop\.json$/);

    await page.getByRole("button", { name: "Copier React" }).click();
    const react = await page.evaluate(() => navigator.clipboard.readText());
    expect(react).toContain('import { Bot, Database, User, Wrench } from "lucide-react"');
    expect(react).toContain("export function AgentLoopDiagram()");

    await page.getByRole("button", { name: "Copier le SVG" }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<svg/);
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain("<title>Boucle d'agent</title>");
    expect(svg).not.toContain("var(");
    expect(svg).not.toContain("data-packet");
  });
});

for (const scheme of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`no axe violations, ${scheme}, ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 } });
      const page = await context.newPage();
      for (const path of ["/diagrammes", "/diagrammes/ifa-orchestration"]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
        await page.waitForTimeout(1200);
        expect(await axeViolations(page)).toEqual([]);
      }
      await context.close();
    });
  }
}
