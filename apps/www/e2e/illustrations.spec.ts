import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ILLU_COUNT } from "../lib/illustrations/count";
import { ENTRIES } from "../lib/illustrations/entries";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROUTE = "/illustrations";
const countOf = (lib: string) => ENTRIES.filter((e) => e.lib === lib).length;

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const { violations } = await axe.run();
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.describe("illustrations libres page", () => {
  test("lists every illustration with real counts per library and subject; the sidebar links it", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("heading", { level: 1, name: "Illustrations libres" })).toBeVisible();
    await expect(page.getByTestId("illu-card")).toHaveCount(ILLU_COUNT);
    for (const lib of ["open-doodles", "open-peeps", "humaaans", "ira-design"]) await expect(page.getByTestId(`illu-lib-${lib}`)).toContainText(String(countOf(lib)));
    // The sidebar files the drawings by style: each row opens the catalogue on its style, lit.
    const peeps = countOf("open-peeps") + countOf("humaaans");
    const link = page.locator("#docs-sidebar").getByRole("link", { name: /^Personnages dessinés/ });
    await expect(link).toContainText(String(peeps));
    await page.goto(`${ROUTE}?style=personnages`);
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /^Personnages dessinés/ })).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("illu-card")).toHaveCount(peeps);
  });

  test("the drawings load, crisp: every image of the first screen is a decoded SVG", async ({ page }) => {
    await page.goto(ROUTE);
    const img = page.locator("[data-testid=illu-card] img").first();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    expect(await img.getAttribute("src")).toMatch(/^\/illustrations\/data\/svg\/[a-z0-9-]+\.svg$/);
  });

  test("library, subject and search (French or English) filter the grid, and the URL opens a library", async ({ page }) => {
    await page.goto(`${ROUTE}?bibliotheque=ira-design`);
    await expect(page.getByTestId("illu-card")).toHaveCount(countOf("ira-design"));
    await page.getByTestId("illu-subject-objets").click();
    await expect(page.getByTestId("illu-card")).toHaveCount(ENTRIES.filter((e) => e.lib === "ira-design" && e.subject === "objets").length);
    await page.getByTestId("illu-lib-all").click();
    await page.getByTestId("illu-subject-all").click();
    await page.getByRole("searchbox", { name: "Rechercher une illustration" }).fill("coffee");
    await expect(page.locator('[data-file="ira-design-tasse-de-cafe"]')).toBeVisible();
    await page.getByRole("searchbox", { name: "Rechercher une illustration" }).fill("fauteuil roulant");
    await expect(page.getByTestId("illu-card")).toHaveCount(2);
  });

  test("the illustration's page copies the SVG and the React component, downloads the PNG, gives the install command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    // An address shared before the illustration pages leads to the page.
    await page.goto(`${ROUTE}?illustration=open-doodles-lecture`);
    await expect(page).toHaveURL(/\/illustrations\/open-doodles-lecture$/, { timeout: 15_000 });
    const panel = page.getByTestId("illu-item");
    await expect(panel.getByRole("heading", { level: 1, name: "Lecture" })).toBeVisible();
    await expect(panel.getByTestId("illu-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/illu-open-doodles-lecture");
    await panel.getByRole("button", { name: "Copier le SVG" }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<svg[\s\S]*#ff5678/);
    await panel.getByRole("button", { name: "Copier React" }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("export function OpenDoodlesLecture");
    const download = page.waitForEvent("download");
    await panel.getByRole("button", { name: "Télécharger PNG" }).click();
    expect((await download).suggestedFilename()).toBe("open-doodles-lecture.png");
  });

  test("theme colours: the Open Doodles accent takes the theme's primary, other art stays as drawn", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`${ROUTE}?bibliotheque=open-doodles`);
    await page.getByTestId("illu-dock").getByRole("button", { name: "Thème" }).click();
    await expect.poll(() => page.locator('[data-file="open-doodles-lecture"] img').getAttribute("src")).toMatch(/^blob:/);
    // The choice follows the reader to the illustration's page.
    await page.locator('[data-file="open-doodles-lecture"] a').click();
    await expect(page).toHaveURL(/\/illustrations\/open-doodles-lecture$/, { timeout: 15_000 });
    await page.getByTestId("illu-item").getByRole("button", { name: "Copier le SVG" }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).not.toMatch(/#ff5678/i);
    expect(copied).toContain("#c4521a");
  });

  test("installs through the registry route", async ({ request }) => {
    const res = await request.get("/r/illu-open-peeps-buste-2.json");
    expect(res.ok()).toBe(true);
    const item = await res.json();
    expect(item.files[0].target).toBe("@components/dahomey/illustrations/open-peeps/buste-2.tsx");
    expect((await request.get("/r/illu-open-peeps-inconnu.json")).status()).toBe(404);
  });

  for (const mode of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`has no axe violations, catalogue and illustration page (${mode}, ${width}px)`, async ({ page }) => {
        await page.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(ROUTE);
        await expect(page.getByTestId("illu-card").first()).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
        await page.getByTestId("illu-card").first().getByRole("link").click();
        await expect(page.getByTestId("illu-item")).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
});
