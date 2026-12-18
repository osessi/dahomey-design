import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { MASCOTS } from "../lib/mascots/catalog";
import { MASCOT_MATERIALS, MASCOT_MOODS } from "../registry/dahomey/ui/mascot/types";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** Counts the WebGL contexts asked for by canvases outside the page (the mascots' shared stage). */
const countContexts = () => {
  const w = window as unknown as { __webgl: number };
  w.__webgl = 0;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    if ((type === "webgl2" || type === "webgl") && !this.isConnected) w.__webgl++;
    return (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
  } as typeof get;
};

async function hydrated(page: Page) {
  const button = page.getByTestId("mascot-moods").getByRole("button").first();
  // Without a GPU (CI) the shaders compile on the CPU: hydration may wait for the first one.
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))), { timeout: 30_000 }).toBe(true);
}

/** Opaque pixels and a checksum of what a mascot's canvas shows. */
const pixels = (mascot: Locator) =>
  mascot.locator("canvas").evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let opaque = 0;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! > 0) opaque++;
      sum = (sum + data[i]! * 3 + data[i + 1]! * 5 + data[i + 2]! * 7 + data[i + 3]!) % 1_000_000_007;
    }
    return { opaque, sum };
  });

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run();
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("mascottes page", () => {
  test("shows the atelier, the real counts and every mascot; the sidebar lists it under Avatars", async ({ page }) => {
    await page.goto("/mascottes");
    await expect(page.getByRole("heading", { level: 1, name: "Mascottes" })).toBeVisible();
    await expect(page.getByTestId("mascot-count")).toHaveText(String(MASCOTS.length));
    await expect(page.getByTestId("mascot-card")).toHaveCount(MASCOTS.length);
    await expect(page.getByTestId("mascot-characters").getByRole("button")).toHaveCount(MASCOTS.length);
    await expect(page.getByTestId("mascot-materials").getByRole("button")).toHaveCount(MASCOT_MATERIALS.length);
    await expect(page.getByTestId("mascot-moods").getByRole("button")).toHaveCount(MASCOT_MOODS.length);
    const group = page.locator("#docs-sidebar").getByTestId("nav-group-avatars");
    await expect(group.getByRole("link", { name: /^Mascottes/ })).toHaveAttribute("aria-current", "page");
    await expect(group.getByRole("link", { name: /^Mascottes/ })).toContainText(String(MASCOTS.length));
  });

  test("draws the mascots on one WebGL context, and they move", async ({ page }) => {
    await page.addInitScript(countContexts);
    await page.goto("/mascottes");
    await hydrated(page);
    const preview = page.getByTestId("mascot-preview");
    await expect.poll(async () => (await pixels(preview)).opaque, { timeout: 30_000 }).toBeGreaterThan(2000);
    const card = page.getByTestId("mascot-card").first();
    await card.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await pixels(card)).opaque, { timeout: 30_000 }).toBeGreaterThan(300);
    expect(await page.evaluate(() => (window as unknown as { __webgl: number }).__webgl)).toBe(1);
    await page.evaluate(() => window.scrollTo(0, 0));
    const a = await pixels(preview);
    await expect.poll(async () => (await pixels(preview)).sum, { timeout: 15_000 }).not.toBe(a.sum);
  });

  test("the atelier's character, material, mood and colour are live, with the matching code", async ({ page }) => {
    await page.goto("/mascottes");
    await hydrated(page);
    const preview = page.getByTestId("mascot-preview");
    await page.getByTestId("mascot-characters").getByRole("button", { name: "Tumi" }).click();
    await expect(preview).toHaveAttribute("data-mascot", "tumi");
    await page.getByTestId("mascot-materials").getByRole("button", { name: /^Céramique émaillée/ }).click();
    await expect(preview).toHaveAttribute("data-material", "ceramic");
    await page.getByTestId("mascot-moods").getByRole("button", { name: "Endormi" }).click();
    await expect(preview).toHaveAttribute("data-mood", "sleepy");
    await expect(preview).toHaveAttribute("aria-label", "Tumi, endormi");
    await page.getByTestId("mascot-colours").getByRole("button", { name: "Thème" }).click();
    const usage = page.getByTestId("mascot-usage");
    await expect(usage).toContainText('import tumi from "@/components/dahomey/mascot/characters/tumi";');
    await expect(usage).toContainText('material="ceramic"');
    await expect(usage).toContainText('mood="sleepy"');
    await expect(usage).toContainText('color="var(--primary)"');
    await expect(page.getByTestId("mascot-install")).toContainText("mascot-tumi");
    await expect(page.getByTestId("mascot-install-engine")).toContainText("@dahomey/mascot");
  });

  test("the collection panel filters by character and by material; a card opens in the atelier", async ({ page }) => {
    // Eleven felt programs compile and draw on the CPU when there is no GPU.
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/mascottes");
    await hydrated(page);
    await page.getByTestId("mascot-filter-character").getByRole("button", { name: /^Hulo/ }).click();
    await expect(page.getByTestId("mascot-card")).toHaveCount(MASCOT_MATERIALS.length);
    await page.getByTestId("mascot-filter-material").getByRole("button", { name: "Feutre" }).click();
    await expect(page.getByTestId("mascot-card")).toHaveCount(1);
    await page.getByTestId("mascot-filter-character").getByRole("button", { name: /^Tous/ }).click();
    await expect(page.getByTestId("mascot-card")).toHaveCount(MASCOTS.length);
    for (const card of await page.getByTestId("mascot-card").all()) await expect(card).toHaveAttribute("data-material", "felt");
    // A card opens the mascot's page, in the card's material.
    const pango = page.locator('[data-testid="mascot-card"][data-mascot="pango"] a');
    await pango.scrollIntoViewIfNeeded();
    await pango.click();
    await expect(page).toHaveURL(/\/mascottes\/pango\?matiere=felt$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Pango" })).toBeVisible();
    // Without a GPU the page renders on the CPU: give the re-render time.
    await expect(page.getByTestId("mascot-preview")).toHaveAttribute("data-mascot", "pango", { timeout: 15_000 });
    await expect(page.getByTestId("mascot-preview")).toHaveAttribute("data-material", "felt", { timeout: 15_000 });
  });

  test("exports a PNG rendered from the shader", async ({ page }) => {
    await page.goto("/mascottes");
    await hydrated(page);
    const download = page.waitForEvent("download");
    await page.getByTestId("mascot-png-256").click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^kpo-plush-waving-256\.png$/);
  });

  for (const mode of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`has no axe violations (${mode}, ${width} px)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: mode });
        await page.goto("/mascottes");
        await hydrated(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
        expect(await axeViolations(page)).toEqual([]);
      });
});
