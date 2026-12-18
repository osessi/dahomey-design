import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";

const index = JSON.parse(readFileSync(path.join(__dirname, "../public/logos/data/index.json"), "utf8")) as {
  total: number;
  categories: { id: string; count: number }[];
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
  await page.goto(`/logos${query}`);
  await page.getByTestId("logo-grid").locator("[data-logo] img").first().waitFor();
}
const tile = (page: Page, slug: string) => page.locator(`[data-logo="${slug}"]`);

test.describe("logos", () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  });

  test("real counts in the sidebar, the page and the categories", async ({ page }) => {
    await open(page);
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /^Logos\s*\d/ })).toContainText(String(index.total));
    await expect(page.getByTestId("logo-count")).toHaveText(`${nf.format(index.total)} logos`);
    const ai = index.categories.find((c) => c.id === "ai")!;
    await expect(page.getByTestId("logo-category-ai-count").first()).toHaveText(nf.format(ai.count));
    await page.getByTestId("logo-category-ai").first().click();
    await expect(page.getByTestId("logo-count")).toHaveText(`${nf.format(ai.count)} logos`);
    await expect(page).toHaveURL(/categorie=ai/);
  });

  test("searches by brand and by category, French or English, with or without accents", async ({ page }) => {
    await open(page);
    const search = page.getByRole("searchbox", { name: "Rechercher un logo" });
    await search.fill("github");
    await expect(tile(page, "github")).toBeVisible();
    await search.fill("postgres");
    await expect(tile(page, "postgresql")).toBeVisible();
    // A category, in French with or without accents, or in English: the same logos.
    await search.fill("base de donnees");
    await expect(page.getByTestId("logo-count")).toHaveText(`${nf.format(index.categories.find((c) => c.id === "database")!.count)} logos pour « base de donnees »`);
    const plain = await page.getByTestId("logo-count").textContent();
    await search.fill("base de données");
    await expect(page.getByTestId("logo-count")).toHaveText(plain!.replace("donnees", "données"));
    await search.fill("zzzqqq");
    await expect(page.getByText(/Aucun logo pour « zzzqqq »/)).toBeVisible();
  });

  test("follows the theme, and the background choice picks the light or dark file", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "?q=github");
    const img = tile(page, "github").locator("img");
    await expect(img).toHaveAttribute("src", "/logos/data/svg/github-dark.svg");
    await page.getByRole("group", { name: "Fond" }).getByRole("button", { name: "Clair" }).click();
    await expect(img).toHaveAttribute("src", "/logos/data/svg/github-light.svg");
    await page.getByRole("group", { name: "Variante" }).getByRole("button", { name: "Logotype" }).click();
    await expect(img).toHaveAttribute("src", "/logos/data/svg/github-wordmark-light.svg");
  });

  test("the panel gives sources, guidelines, copies and the install command", async ({ page }) => {
    await open(page, "?q=github");
    await tile(page, "github").click();
    const panel = page.getByTestId("logo-panel");
    await expect(panel.getByRole("heading", { name: "GitHub" })).toBeVisible();
    await expect(panel.getByTestId("logo-guidelines")).toHaveAttribute("href", /^https:\/\//);
    await expect(panel.getByTestId("logo-sources").getByRole("link").first()).toHaveAttribute("href", /^https:\/\/svgl\.app\/library\/github/);
    await expect(panel.getByTestId("install-command")).toHaveText("pnpm dlx shadcn@latest add @dahomey/logo-github");

    await panel.getByTestId("copy-svg").click();
    await expect(panel.getByTestId("copy-svg")).toContainText("Copié");
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);

    await panel.getByTestId("copy-react").click();
    await expect(panel.getByTestId("copy-react")).toContainText("Copié");
    const react = await page.evaluate(() => navigator.clipboard.readText());
    expect(react).toContain("export function GithubLogo(");
    expect(react).toContain("trademarks of their owner");

    await panel.getByTestId("copy-url").click();
    await expect(panel.getByTestId("copy-url")).toContainText("Copié");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^https:\/\/.+\/logos\/data\/svg\/github-(light|dark)\.svg$/);

    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
  });

  test("⌘K finds a logo and opens it", async ({ page }) => {
    await page.goto("/docs");
    await page.keyboard.press("ControlOrMeta+k");
    await page.getByRole("combobox").fill("supabase");
    await page.getByRole("option", { name: /Supabase/ }).first().click();
    await expect(page).toHaveURL(/\/logos\?logo=supabase/);
    await expect(page.getByTestId("logo-panel").getByRole("heading", { name: "Supabase" })).toBeVisible();
  });

  test("Simple Icons: « Outils et intégrations », official colour, plain version where it would vanish", async ({ page }) => {
    const integrations = index.categories.find((c) => c.id === "integrations")!;
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "?categorie=integrations");
    await expect(page.getByTestId("logo-category-integrations")).toContainText("Outils et intégrations");
    await expect(page.getByTestId("logo-count")).toHaveText(`${nf.format(integrations.count)} logos`);

    // A brand already in the collection keeps its existing logo, once.
    const search = page.getByRole("searchbox", { name: "Rechercher un logo" });
    await page.getByTestId("logo-category-all").click();
    await search.fill("github");
    await expect(tile(page, "github")).toBeVisible();
    await expect(tile(page, "github-2")).toHaveCount(0);

    // A dark brand colour: the white version on dark tiles, the official colour on light ones.
    await search.fill("about.me");
    const img = tile(page, "about-me").locator("img");
    await expect(img).toHaveAttribute("src", "/logos/data/svg/about-me-dark.svg");
    await page.getByRole("group", { name: "Fond" }).getByRole("button", { name: "Clair" }).click();
    await expect(img).toHaveAttribute("src", "/logos/data/svg/about-me-light.svg");

    await tile(page, "about-me").click();
    const panel = page.getByTestId("logo-panel");
    await expect(panel.getByRole("heading", { name: "about.me" })).toBeVisible();
    await expect(panel.getByText("Version sombre")).toBeVisible();
    await expect(panel.getByTestId("logo-guidelines")).toHaveAttribute("href", "https://about.me/assets");
    await expect(panel.getByTestId("logo-sources").getByRole("link").first()).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/simple-icons\/simple-icons\/blob\/[0-9a-f]{40}\/icons\/aboutdotme\.svg$/,
    );
    await expect(panel.getByTestId("install-command")).toHaveText("pnpm dlx shadcn@latest add @dahomey/logo-about-me");
    await panel.getByTestId("copy-react").click();
    await expect(panel.getByTestId("copy-react")).toContainText("Copié");
    const react = await page.evaluate(() => navigator.clipboard.readText());
    expect(react).toContain("export function AboutMeLogo(");
    expect(react).toContain("Official colour (hex): 333333");
  });

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations, ${colorScheme}, ${width}px`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await open(page);
        expect(await axeViolations(page)).toEqual([]);
        await tile(page, "1password").click();
        await expect(page.getByTestId("logo-panel")).toBeVisible();
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  }
});
