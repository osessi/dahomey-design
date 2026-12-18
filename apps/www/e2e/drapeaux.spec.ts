import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";

const index = JSON.parse(readFileSync(path.join(__dirname, "../public/flags/data/index.json"), "utf8")) as {
  total: number;
  kinds: { id: string; count: number }[];
};
const nf = new Intl.NumberFormat("fr-FR");
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
}

async function open(page: Page, query = "") {
  await page.goto(`/drapeaux${query}`);
  await page.getByTestId("flag-grid").locator("[data-flag-id]").first().waitFor();
}
const tile = (page: Page, id: string) => page.locator(`[data-flag-id="${id}"]`);
const count = (page: Page) => page.getByTestId("flag-count");

test.describe("drapeaux", () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  });

  test("real counts in the sidebar, the page and the filters", async ({ page }) => {
    await open(page);
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /Drapeaux/ })).toContainText(String(index.total));
    await expect(count(page)).toHaveText(`${nf.format(index.total)} drapeaux`);
    const country = index.kinds.find((k) => k.id === "country")!;
    await expect(page.getByTestId("flag-kind-country-count").first()).toHaveText(nf.format(country.count));
    await page.getByTestId("flag-kind-signal").first().click();
    await expect(count(page)).toHaveText("30 drapeaux");
  });

  test("searches by name, French or English, and by ISO code", async ({ page }) => {
    await open(page);
    const search = page.getByRole("searchbox", { name: "Rechercher un drapeau" });
    for (const q of ["benin", "Bénin", "BJ", "BEN", "204"]) {
      await search.fill(q);
      await expect(page.getByTestId("flag-grid").locator("[data-flag-id]").first(), q).toHaveAttribute("data-flag-id", "bj");
    }
    await search.fill("germany");
    await expect(tile(page, "de")).toBeVisible();
    await search.fill("us-tx");
    await expect(page.getByTestId("flag-grid").locator("[data-flag-id]").first()).toHaveAttribute("data-flag-id", "us-tx");
    await search.fill("zzzqqq");
    await expect(page.getByText(/Aucun drapeau pour « zzzqqq »/)).toBeVisible();
  });

  test("continent and region filters", async ({ page }) => {
    await open(page);
    await page.getByTestId("flag-continent-africa").first().click();
    await page.getByTestId("flag-region-western-africa").first().click();
    await expect(tile(page, "bj")).toBeVisible();
    await expect(tile(page, "fr")).toHaveCount(0);
    await expect(page).toHaveURL(/continent=africa&region=western-africa/);
  });

  test("every shape, and the wave stays still under reduced motion", async ({ page }) => {
    await open(page, "?q=benin");
    const shapes = page.getByRole("group", { name: "Forme" }).first();
    await shapes.getByRole("button", { name: "Cercle" }).click();
    await expect(tile(page, "bj").locator("img")).toHaveAttribute("src", "/flags/data/svg/circle/bj.svg");
    await shapes.getByRole("button", { name: "1:1" }).click();
    await expect(tile(page, "bj").locator("img")).toHaveAttribute("src", "/flags/data/svg/square/bj.svg");
    await shapes.getByRole("button", { name: "Ondulé" }).click();
    const cloth = tile(page, "bj").locator(".dh-flag-cloth").last();
    await expect(cloth).toHaveCount(1);
    const moving = await cloth.evaluate((el) => getComputedStyle(el).animationName);
    expect(moving).toBe("dh-flag-cloth");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await cloth.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await cloth.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  });

  test("the panel gives codes, sources and the install command, and copies", async ({ page }) => {
    await open(page, "?q=texas");
    await tile(page, "us-tx").click();
    const panel = page.getByTestId("flag-panel");
    await expect(panel.getByRole("heading", { name: "Texas" })).toBeVisible();
    await expect(panel.getByTestId("flag-sources").getByRole("link", { name: "Wikimedia Commons" })).toHaveAttribute("href", /commons\.wikimedia\.org\/wiki\/File:Flag_of_Texas\.svg/);
    await expect(panel.getByTestId("install-command")).toHaveText("pnpm dlx shadcn@latest add @dahomey/flag-us-tx");

    await panel.getByRole("group", { name: "Forme" }).getByRole("button", { name: "Arrondi" }).click();
    await panel.getByTestId("copy-svg").click();
    await expect(panel.getByTestId("copy-svg")).toContainText("Copié");
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512"/);
    expect(svg).toContain('rx="96"');

    await panel.getByTestId("copy-react").click();
    await expect(panel.getByTestId("copy-react")).toContainText("Copié");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("export const flagUsTx = defineFlag(");

    await page.goto("/drapeaux?drapeau=bj");
    await expect(page.getByTestId("flag-facts")).toContainText("BEN");
    await expect(page.getByTestId("flag-facts")).toContainText("204");
  });

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, ${colorScheme}, ${width}px`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await open(page);
        expect(await axeViolations(page)).toEqual([]);
        await tile(page, "af").click();
        await expect(page.getByTestId("flag-panel")).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  }
});
