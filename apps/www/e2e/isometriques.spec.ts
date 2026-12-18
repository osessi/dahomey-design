import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { FIGURES } from "../lib/isometric/catalogue";
import { categoryCounts } from "../lib/isometric/filter";

/** RGBA of the top-left pixel of an 8-bit RGBA PNG. */
function firstPixel(png: Buffer): number[] {
  const idat: Buffer[] = [];
  for (let at = 8; at < png.length; ) {
    const len = png.readUInt32BE(at);
    const type = png.toString("ascii", at + 4, at + 8);
    if (type === "IDAT") idat.push(png.subarray(at + 8, at + 8 + len));
    at += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  return [...raw.subarray(1, 5)];
}

const cards = (page: import("@playwright/test").Page) => page.getByTestId("iso-card");

test.describe("isometric catalogue", () => {
  test("shows every figure, and the categories count them", async ({ page }) => {
    await page.goto("/isometriques");
    await expect(page.getByRole("heading", { level: 1, name: "Isométriques" })).toBeVisible();
    await expect(cards(page)).toHaveCount(FIGURES.length);
    const sidebar = page.getByTestId("collection-panel");
    await expect(sidebar.getByTestId("iso-cat-all")).toContainText(String(FIGURES.length));
    for (const { category, count } of categoryCounts(FIGURES, "all")) {
      await expect(sidebar.getByTestId(`iso-cat-${category}`)).toContainText(String(count));
    }
  });

  test("filters by category, access and search", async ({ page }) => {
    await page.goto("/isometriques");
    const afrique = categoryCounts(FIGURES, "all").find((c) => c.category === "afrique")!.count;
    await page.getByTestId("collection-panel").getByTestId("iso-cat-afrique").click();
    await expect(cards(page)).toHaveCount(afrique);
    await expect(page.locator('[data-slug="ganvie-house"]')).toBeVisible();

    await page.getByRole("group", { name: "Accès" }).getByRole("button", { name: "Pro" }).click();
    await expect(cards(page)).toHaveCount(0);
    await expect(page.getByText("Aucun dessin ne correspond à cette recherche.")).toBeVisible();
    await page.getByRole("group", { name: "Accès" }).getByRole("button", { name: "Libres" }).click();
    await expect(cards(page)).toHaveCount(afrique);

    await page.getByTestId("collection-panel").getByTestId("iso-cat-all").click();
    await page.getByPlaceholder(/Rechercher : serveur/).fill("pirogue");
    await expect(page.locator('[data-slug="pirogue"]')).toBeVisible();
    await expect(page.locator('[data-slug="server-rack"]')).toHaveCount(0);
  });

  test("the style dock restyles every card, and resets", async ({ page }) => {
    await page.goto("/isometriques");
    const dock = page.getByTestId("iso-dock");
    const first = cards(page).first().locator("svg");
    await expect(first).toHaveAttribute("data-variant", "stroke");

    await dock.getByRole("button", { name: "Pointillé" }).click();
    await expect(first).toHaveAttribute("data-variant", "dots");
    expect(await first.locator("[stroke-dasharray]").count()).toBeGreaterThan(0);
    await dock.getByRole("button", { name: "Duotone" }).click();
    await expect(cards(page).last().locator("svg")).toHaveAttribute("data-variant", "duotone");

    await dock.getByRole("button", { name: "Miroir" }).click();
    await expect(first.locator("g").first()).toHaveAttribute("transform", "matrix(-1 0 0 1 400 0)");

    await dock.getByRole("button", { name: "Réinitialiser" }).click();
    await expect(first).toHaveAttribute("data-variant", "stroke");
    await expect(dock.getByRole("button", { name: "Réinitialiser" })).toBeDisabled();
  });

  test("a figure answers the pointer", async ({ page }) => {
    await page.goto("/isometriques");
    const svg = page.locator('[data-slug="server-rack"] svg');
    await expect(svg).toHaveAttribute("data-active", "");
    // Hover again until the page has hydrated and the figure listens.
    await expect(async () => {
      await page.mouse.move(0, 0);
      await svg.hover();
      await expect(svg).not.toHaveAttribute("data-active", "", { timeout: 500 });
    }).toPass();
  });

  test("a card opens the figure's page, which copies the SVG and the install command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/isometriques");
    await page.getByRole("link", { name: "Baie de serveurs : ouvrir" }).click();
    await expect(page).toHaveURL(/\/isometriques\/server-rack$/, { timeout: 15_000 });
    const panel = page.getByTestId("iso-item");
    await expect(panel.getByRole("heading", { level: 1, name: "Baie de serveurs" })).toBeVisible();
    await expect(panel.getByTestId("iso-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/iso-server-rack");
    await expect(panel.getByTestId("iso-install-url")).toHaveText(/^pnpm dlx shadcn@latest add https:\/\/.+\/r\/iso-server-rack\.json$/);

    await panel.getByRole("button", { name: "Copier le SVG" }).click();
    await expect(panel.getByRole("button", { name: "Copié" })).toBeVisible();
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"')).toBe(true);
    expect(svg).toContain("<title>Baie de serveurs</title>");
    expect(svg).not.toContain("var(");

    await panel.getByRole("button", { name: "Copier React" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("export function IsoServerRack(");

    const download = page.waitForEvent("download");
    await panel.getByRole("button", { name: "Télécharger PNG" }).click();
    const png = await download;
    expect(png.suggestedFilename()).toBe("server-rack.png");
    // Opaque, on the theme's background: readable when opened outside the site.
    const background = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--background").trim());
    const [r, g, b, a] = firstPixel(readFileSync((await png.path())!));
    expect(a).toBe(255);
    expect("#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")).toBe(background.toLowerCase());
  });

  test("under reduced motion the figures stay still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/isometriques");
    const svg = page.locator('[data-slug="server-rack"] svg');
    await svg.hover();
    await page.mouse.move(10, 10);
    await svg.hover({ position: { x: 120, y: 90 } });
    await expect(svg).toHaveAttribute("data-active", "");
  });

  test("the docs sidebar files the catalogue in five themes, with real counts", async ({ page }) => {
    await page.goto("/docs");
    const rows = page.locator("#docs-sidebar").getByRole("link", { name: /^Iso · / });
    await expect(rows).toHaveCount(5);
    const counts = (await rows.allTextContents()).map((t) => Number(t.replace(/\D/g, "")));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(FIGURES.length);
    const afrique = page.locator("#docs-sidebar").getByRole("link", { name: /^Iso · Afrique/ });
    await expect(async () => {
      await afrique.click();
      await expect(page).toHaveURL(/\/isometriques\?theme=afrique$/, { timeout: 3000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByTestId("iso-card")).toHaveCount(FIGURES.filter((f) => f.category === "afrique").length);
  });
});
