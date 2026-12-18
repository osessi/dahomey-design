import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const cards = (page: Page) => page.getByTestId("fa-card");
const card = (page: Page, name: string) => page.locator(`[data-testid="fa-card"][data-name="${name}"]`);
/** The marks of a card's sign, as data-mark digits. */
const marksOf = (page: Page, name: string) =>
  card(page, name).evaluate((el) => [...el.querySelectorAll("[data-mark]")].map((m) => m.getAttribute("data-mark")).join(""));

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
}

test.describe("Signes du Fa", () => {
  test("draws all 256 signs: 16 principal, 240 derived", async ({ page }) => {
    await page.goto("/signes-du-fa");
    await expect(page.getByRole("heading", { level: 1, name: "Signes du Fa" })).toBeVisible();
    await expect(cards(page)).toHaveCount(256);
    await expect(page.getByTestId("fa-grid-principal").getByTestId("fa-card")).toHaveCount(16);
    await expect(page.getByTestId("fa-grid-derived").getByTestId("fa-card")).toHaveCount(240);
    // Gbe-Medji is all single marks; Gbe-Yeku is Gbe on the right, Yeku on the left.
    expect(await marksOf(page, "Gbe-Medji")).toBe("11111111");
    expect(await marksOf(page, "Gbe-Yeku")).toBe("22221111");
    const all = await cards(page).evaluateAll((els) =>
      els.map((el) => [...el.querySelectorAll("[data-mark]")].map((m) => m.getAttribute("data-mark")).join("")),
    );
    expect(new Set(all).size).toBe(256);
  });

  test("signs are visible before hydration", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/signes-du-fa");
    const mark = card(page, "Fu-Tché").locator(".dh-fa-mark").first();
    expect(await mark.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await context.close();
  });

  test("the marks draw in on scroll", async ({ page }) => {
    await page.goto("/signes-du-fa");
    const last = card(page, "Fu-Tché");
    await expect(last).toHaveAttribute("data-draw", "armed", { timeout: 15_000 });
    expect(await last.locator(".dh-fa-mark").first().evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveAttribute("data-draw", "in");
    expect(await last.locator(".dh-fa-mark").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("fa-draw");
    await expect.poll(() => last.locator(".dh-fa-mark").last().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("under reduced motion every sign is drawn at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/signes-du-fa");
    const last = card(page, "Fu-Tché");
    await expect(last).toHaveAttribute("data-draw", "armed", { timeout: 15_000 });
    const style = await last.locator(".dh-fa-mark").first().evaluate((el) => [getComputedStyle(el).opacity, getComputedStyle(el).animationName]);
    expect(style).toEqual(["1", "none"]);
  });

  test("filters by principal sign", async ({ page }) => {
    await page.goto("/signes-du-fa");
    const aside = page.getByTestId("collection-panel");
    await expect(aside.getByTestId("fa-filter-all")).toContainText("256");
    await expect(async () => {
      await aside.getByTestId("fa-filter-Guda").click();
      await expect(cards(page)).toHaveCount(31, { timeout: 1000 });
    }).toPass();
    await expect(page.getByTestId("fa-grid-principal").getByTestId("fa-card")).toHaveCount(1);
    await expect(card(page, "Guda-Medji")).toBeVisible();
    await expect(card(page, "Guda-Sa")).toBeVisible();
    await expect(card(page, "Sa-Guda")).toBeVisible();
    await expect(card(page, "Gbe-Yeku")).toHaveCount(0);
    await aside.getByTestId("fa-filter-all").click();
    await expect(cards(page)).toHaveCount(256);
  });

  test("a card opens the sign's page: the sign, its components, its names, and copies it", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/signes-du-fa");
    await page.getByRole("link", { name: "Gbe-Yeku", exact: true }).click();
    await expect(page).toHaveURL(/\/signes-du-fa\/gbe-yeku$/, { timeout: 15_000 });
    const panel = page.getByTestId("fa-item");
    await expect(panel.getByRole("heading", { level: 1, name: "Gbe-Yeku" })).toBeVisible();
    await expect(panel.getByRole("img", { name: "Gbe-Yeku" })).toBeVisible();
    await expect(panel.getByTestId("fa-names")).toContainText("Ogbe à droite, Oyeku à gauche");
    await expect(panel.getByTestId("fa-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/fa-sign");
    await expect(panel.getByTestId("fa-install-url")).toHaveText(/^pnpm dlx shadcn@latest add https?:\/\/.+\/r\/fa-sign\.json$/);
    await expect(panel.getByTestId("fa-usage")).toContainText('<FaSign name="Gbe-Yeku"');

    await panel.getByRole("button", { name: "Copier le SVG" }).click();
    await expect(panel.getByRole("button", { name: "Copié" })).toBeVisible();
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 14"')).toBe(true);
    expect(svg).toContain("<title>Gbe-Yeku</title>");
    expect(svg.match(/<rect /g)).toHaveLength(12);
    expect(svg).not.toContain("var(");

    await panel.getByRole("button", { name: "Copier React" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("export function GbeYeku(");

    const download = page.waitForEvent("download");
    await panel.getByRole("button", { name: "Télécharger PNG" }).click();
    expect((await download).suggestedFilename()).toBe("gbe-yeku.png");

    // A component links to its principal sign's page.
    await panel.getByRole("link", { name: /Gauche : Yeku/ }).click();
    await expect(page).toHaveURL(/\/signes-du-fa\/yeku-medji$/, { timeout: 15_000 });
    await expect(page.getByTestId("fa-item").getByRole("heading", { level: 1, name: "Yeku-Medji" })).toBeVisible();
    await expect(page.getByTestId("fa-item")).toContainText("Oyeku Meji");
  });

  test("a sign's page: its family, the previous and next signs, its components by keyboard", async ({ page }) => {
    await page.goto("/signes-du-fa/gbe-medji");
    const panel = page.getByTestId("fa-item");
    // On a principal sign both components are the sign itself: not links.
    await expect(panel.getByRole("link", { name: /Droite, lue en premier : Gbe/ })).toHaveCount(0);
    await expect(page.getByTestId("item-frame-pager").getByRole("link", { name: /Yeku-Medji/ })).toHaveAttribute("href", /\/signes-du-fa\/yeku-medji$/);
    await expect(page.getByTestId("item-related").getByRole("link")).toHaveCount(8);
    await page.goto("/signes-du-fa/gbe-yeku");
    const right = page.getByTestId("fa-item").getByRole("link", { name: /Droite, lue en premier : Gbe/ });
    await right.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/signes-du-fa\/gbe-medji$/, { timeout: 15_000 });
  });

  test("the docs sidebar lists the page under Icônes et logos with its real count", async ({ page }) => {
    await page.goto("/docs");
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /Signes du Fa/ });
    await expect(link).toContainText("256");
    await expect(page.locator("#docs-sidebar section").filter({ has: page.getByRole("link", { name: /Signes du Fa/ }) }).getByRole("heading")).toContainText("Icônes et logos");
    await link.click();
    await expect(page).toHaveURL(/\/signes-du-fa$/, { timeout: 15_000 });
  });

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, ${colorScheme}, ${width}px`, async ({ page }) => {
        // axe walks 256 cards: give it room on a loaded machine.
        test.setTimeout(120_000);
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/signes-du-fa");
        await expect(card(page, "Gbe-Medji")).toHaveAttribute("data-draw", /armed|in/, { timeout: 15_000 });
        expect(await axeViolations(page)).toEqual([]);
        await page.getByRole("link", { name: "Gbe-Yeku", exact: true }).click();
        await expect(page.getByTestId("fa-item")).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  }
});
