import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// One page per item for the catalogues under ~1,500 items; a shareable side panel for icons, logos, flags.

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run();
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const PAGES = [
  { path: "/isometriques/server-rack", title: "Baie de serveurs", catalogue: "/isometriques" },
  { path: "/signes-du-fa/gbe-yeku", title: "Gbe-Yeku", catalogue: "/signes-du-fa" },
  { path: "/illustrations/open-doodles-lecture", title: "Lecture", catalogue: "/illustrations" },
  { path: "/sons/click-001", title: "Click 001", catalogue: "/sons" },
  { path: "/blocs/floating-header", title: "En-tête flottant", catalogue: "/blocs" },
  { path: "/3d/gift", title: "Cadeau", catalogue: "/3d" },
  { path: "/bots/senami", title: "Sènami", catalogue: "/bots" },
  { path: "/mascottes/kpo", title: "Kpo", catalogue: "/mascottes" },
];

test.describe("item pages", () => {
  for (const p of PAGES) {
    test(`${p.path}: its title, the way back to its catalogue, its neighbours, previous and next`, async ({ page }) => {
      const response = await page.goto(p.path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: p.title })).toBeVisible();
      await expect(page.getByTestId("item-frame-crumbs").getByRole("link")).toHaveAttribute("href", p.catalogue);
      await expect(page.getByTestId("item-frame-pager").getByRole("link")).toHaveCount(2);
      await expect(page.getByTestId("collection-panel").locator('[aria-current="page"]')).toHaveText(p.title, { timeout: 15_000 });
      // The top bar names the item once the page is up.
      await expect(page.getByRole("navigation", { name: "Fil d'Ariane" }).locator('[aria-current="page"]')).toHaveText(p.title, { timeout: 15_000 });
    });
  }

  test("an unknown item answers 404", async ({ page }) => {
    expect((await page.goto("/isometriques/no-such-figure"))?.status()).toBe(404);
  });

  test("a sound's page plays it and gives its install command", async ({ page }) => {
    await page.goto("/sons/click-001");
    await expect(page.getByTestId("sound-item-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/sound-click-001");
    await expect(page.getByTestId("sound-item-player").getByRole("button", { name: "Écouter Click 001" })).toBeVisible();
  });

  test("grid cards lead to the pages (sounds by their title)", async ({ page }) => {
    await page.goto("/sons");
    const link = page.getByTestId("sound-link").first();
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^\/sons\/[a-z0-9-]+$/);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  for (const colorScheme of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`no axe violations on an item page, ${colorScheme}, ${width}px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/isometriques/server-rack");
        await expect(page.getByTestId("iso-item")).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
});

test.describe("side panels with a shareable address", () => {
  const CASES = [
    { path: "/icons", param: "icone", id: "lucide-house", panel: "icon-panel", related: "icon-related" },
    { path: "/logos", param: "logo", id: "github", panel: "logo-panel", related: "logo-related" },
    { path: "/drapeaux", param: "drapeau", id: "bj", panel: "flag-panel", related: "flag-related" },
  ];
  for (const c of CASES) {
    for (const width of [1280, 390]) {
      test(`${c.path} at ${width}px: ?i= opens the panel, Tab stays in it, a neighbour opens in it, Escape closes it and clears the address`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${c.path}?i=${c.id}`);
        const panel = page.getByTestId(c.panel);
        await expect(panel).toBeVisible({ timeout: 20_000 });
        await expect(panel).toHaveAttribute("role", "dialog");
        await expect(page).toHaveURL(new RegExp(`[?&]${c.param}=${c.id}`));
        // The panel fits the screen.
        const box = (await panel.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        // Tab cycles inside.
        for (let i = 0; i < 40; i++) await page.keyboard.press("Tab");
        expect(await panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        expect(await axeViolations(page)).toEqual([]);
        // A neighbour opens in the same panel, and in the address.
        const next = panel.getByTestId(c.related).getByRole("button").first();
        const key = await next.getAttribute("data-key");
        await next.click();
        await expect(page).toHaveURL(new RegExp(`[?&]${c.param}=${key}`));
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
        await expect(page).not.toHaveURL(new RegExp(`[?&](${c.param}|i)=`));
      });
    }
  }
});
