import { expect, test, type Page } from "@playwright/test";
import { MAP_COMPONENT_COUNT } from "../lib/maps/component-count";
import { MAP_COUNT, MAP_KIND_COUNTS } from "../lib/maps/count";
import { MAP_COMPONENTS } from "../lib/maps/meta";

const axePath = require.resolve("axe-core/axe.min.js");

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** Mounts every lazy demo and loads the thumbnails, then comes back to the top. */
async function wakeAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

test.describe("cartes", () => {
  test("the sidebar has its own Cartes géographiques section with the real count", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/cartes");
    const total = MAP_COUNT + MAP_COMPONENT_COUNT;
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: new RegExp(`^Monde, continents et pays\\s*${MAP_COUNT}$`) })).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("maps-total")).toContainText(`${total} éléments`);
    const sections = page.getByTestId("maps-sections");
    await expect(sections.getByRole("link", { name: new RegExp(`Pays\\s*${MAP_KIND_COUNTS.country}`) })).toBeVisible();
    await expect(page.getByTestId("maps-components").getByRole("link")).toHaveCount(MAP_COMPONENTS.length);
  });

  test("the Benin showcase: twelve departments, cities, selection from the map and from the list", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/cartes");
    const showcase = page.getByTestId("benin-showcase");
    const map = showcase.getByRole("listbox", { name: "Régions de Bénin" });
    await expect(map.getByRole("option")).toHaveCount(12);
    for (const city of ["Cotonou", "Porto-Novo", "Abomey", "Ouidah", "Parakou"]) await expect(showcase.getByRole("img", { name: new RegExp(`^${city}`) })).toHaveCount(1);
    await map.getByRole("option", { name: "Borgou" }).click();
    await expect(map.getByRole("option", { name: "Borgou" })).toHaveAttribute("aria-selected", "true");
    const zou = showcase.getByTestId("benin-departments").getByRole("button", { name: "Zou" });
    await zou.click();
    await expect(zou).toHaveAttribute("aria-pressed", "true");
    await expect(map.getByRole("option", { name: "Zou" })).toHaveAttribute("aria-selected", "true");
    // Keyboard: the arrows go from department to department.
    await map.getByRole("option", { name: "Borgou" }).focus();
    await page.keyboard.press("ArrowUp");
    await expect(page.locator(":focus")).toHaveAttribute("role", "option");
    await expect(page.locator(":focus")).toHaveAttribute("aria-label", "Alibori");
    await page.keyboard.press("Enter");
    await expect(map.getByRole("option", { name: "Alibori" })).toHaveAttribute("aria-selected", "true");
    await expect(showcase.getByTestId("map-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/map-bj @dahomey/map");
  });

  test("zoom: buttons, keys, and the projection switch to a globe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/cartes");
    const showcase = page.getByTestId("benin-showcase");
    const layer = showcase.locator('[data-slot="map"] svg > g').first();
    await expect(layer).toHaveAttribute("transform", "translate(0 0) scale(1)");
    await showcase.getByRole("button", { name: "Zoomer", exact: true }).click();
    await expect.poll(() => layer.getAttribute("transform")).toMatch(/scale\(1\.6\)$/);
    await showcase.getByRole("button", { name: "Recadrer", exact: true }).click();
    await expect.poll(() => layer.getAttribute("transform")).toBe("translate(0 0) scale(1)");
    await showcase.getByRole("button", { name: "Globe" }).click();
    await expect(showcase.locator('[data-slot="map"] svg path').first()).toBeVisible();
  });

  test("live demos: an example choropleth, markers that cluster, a turning globe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/cartes");
    await page.locator("#demos").scrollIntoViewIfNeeded();
    await expect(page.getByText("Données d'exemple, fictives : remplacez-les par les vôtres.")).toBeVisible();
    await expect(page.getByRole("list", { name: "Légende : Indice (exemple)" })).toBeVisible();
    await expect(page.getByRole("button", { name: /lieux : .*Zoomer sur ce groupe/ }).first()).toBeVisible();
    const globe = page.getByRole("img", { name: /Bénin en évidence/ });
    await expect(globe).toBeVisible();
    const before = await globe.locator("path").nth(1).getAttribute("d");
    await page.waitForTimeout(600);
    expect(await globe.locator("path").nth(1).getAttribute("d")).not.toBe(before);
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByRole("button", { name: "Tourner" })).toBeVisible();
  });

  test("a country's panel: search, open, projection, install, copy and downloads", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/cartes");
    await page.getByTestId("maps-search").fill("france");
    const card = page.getByTestId("maps-countries").getByTestId("map-card");
    await expect(card).toHaveCount(1);
    await card.getByRole("button").click();
    const panel = page.getByTestId("map-panel");
    await expect(panel.getByRole("heading", { name: "France" })).toBeVisible();
    await expect(panel.getByRole("group", { name: "Carte : France" })).toBeVisible();
    await expect(panel.getByTestId("map-omitted")).toContainText("Guyane");
    await expect(panel.getByTestId("map-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/map-fr @dahomey/map");
    await panel.getByRole("button", { name: "Copier le SVG" }).click();
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg).toMatch(/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    expect(svg).not.toContain("var(--");
    expect(svg).not.toContain("tabindex");
    await panel.getByRole("button", { name: "Copier React" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('import { mapFr } from "@/components/dahomey/maps/data/fr";');
    const [png] = await Promise.all([page.waitForEvent("download"), panel.getByRole("button", { name: "Télécharger PNG" }).click()]);
    expect(png.suggestedFilename()).toBe("carte-fr.png");
    const [file] = await Promise.all([page.waitForEvent("download"), panel.getByRole("button", { name: "Télécharger SVG" }).click()]);
    expect(file.suggestedFilename()).toBe("carte-fr.svg");
    await panel.getByRole("button", { name: "Mercator" }).click();
    await expect(panel.getByRole("button", { name: "Mercator" })).toHaveAttribute("aria-pressed", "true");
  });

  test("the registry serves a map by its name, and refuses anything else", async ({ request }) => {
    const ok = await request.get("/r/map-bj.json");
    expect(ok.status()).toBe(200);
    expect((await ok.json()).files[0].content).toContain("export const mapBj");
    expect((await request.get("/r/map-core.json")).status()).toBe(200);
    expect((await request.get("/r/map-nope.json")).status()).toBe(404);
    expect((await request.get("/r/map-..%2Findex.json")).status()).toBe(404);
  });

  test("a component page shows the live demo and the install command", async ({ page }) => {
    await page.goto("/cartes/choropleth");
    await expect(page.getByRole("heading", { level: 1, name: "Choroplèthe" })).toBeVisible();
    await expect(page.getByTestId("maps-install")).toContainText("@dahomey/choropleth");
    await expect(page.getByRole("listitem", { name: "Littoral : 88" })).toBeVisible();
  });
});

for (const scheme of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`cartes: no axe violations, ${scheme}, ${width}px`, async ({ browser }) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 } });
      const page = await context.newPage();
      for (const path of ["/cartes", ...MAP_COMPONENTS.map((c) => `/cartes/${c.slug}`)]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
        await wakeAll(page);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await context.close();
    });
  }
}
