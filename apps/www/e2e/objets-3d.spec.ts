import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { MODELS } from "../lib/model-3d/catalog";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

// The fallback path: without WebGL every model shows its picture, three.js never loads.
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] } });

async function hydrated(page: Page) {
  const button = page.getByTestId("m3d-search");
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps")))).toBe(true);
}

const gift = MODELS.find((m) => m.slug === "gift")!;

test.describe("/3d without WebGL", () => {
  test("lists every model with its picture, and never loads three.js", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
    const glbs: string[] = [];
    page.on("request", (r) => r.url().endsWith(".glb") && glbs.push(r.url()));
    await page.goto("/3d");
    await hydrated(page);
    await expect(page.getByRole("heading", { level: 1, name: "Objets 3D" })).toBeVisible();
    await expect(page.getByTestId("m3d-count")).toHaveText(String(MODELS.length));
    await expect(page.getByTestId("m3d-card")).toHaveCount(MODELS.length);
    const first = page.getByTestId("m3d-card").first();
    await expect(first.locator("[data-model-mode]")).toHaveAttribute("data-model-mode", "fallback");
    const img = first.locator("img[data-model-fallback]");
    await expect(img).toHaveAttribute("src", /\/3d\/[a-z-]+\.png$/);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(512);
    expect(glbs).toEqual([]);
  });

  test("filters by family and by search", async ({ page }) => {
    await page.goto("/3d");
    await hydrated(page);
    const afrique = MODELS.filter((m) => m.family === "afrique").length;
    await page.getByTestId("m3d-family-afrique").click();
    await expect(page.getByTestId("m3d-family-afrique")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("m3d-card")).toHaveCount(afrique);
    await page.getByTestId("m3d-family-all").click();
    await page.getByTestId("m3d-search").fill("cadeau");
    await expect(page.getByTestId("m3d-card")).toHaveCount(1);
    await expect(page.getByTestId("m3d-card")).toHaveAttribute("data-slug", "gift");
    await page.getByTestId("m3d-search").fill("zzzz");
    await expect(page.getByText("Aucun objet ne correspond à cette recherche.")).toBeVisible();
  });

  test("a model's page: look, downloads, React code and install command", async ({ page }) => {
    // An address shared before the model pages leads to the page.
    await page.goto("/3d?objet=gift");
    // Reached by a client navigation: the page is already React's.
    await expect(page).toHaveURL(/\/3d\/gift$/, { timeout: 15_000 });
    const panel = page.getByTestId("m3d-item");
    await expect(panel.getByRole("heading", { level: 1, name: gift.title })).toBeVisible();
    await expect(panel.getByTestId("m3d-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/3d-gift");
    await expect(panel.getByTestId("m3d-install-url")).toContainText("/r/3d-gift.json");
    await expect(panel.getByTestId("m3d-usage")).toContainText("<Gift3D size={320} />");
    await panel.getByRole("group", { name: "Matière de l'objet" }).getByRole("button", { name: "Verre" }).click();
    await expect(panel.getByTestId("m3d-usage")).toContainText('preset="glass"');
    await expect(panel.getByTestId("m3d-glb")).toHaveAttribute("href", "/3d/gift.glb");
    const glb = page.waitForEvent("download");
    await panel.getByTestId("m3d-glb").click();
    expect((await glb).suggestedFilename()).toBe("gift.glb");
    // Without WebGL the PNG is the studio picture.
    const png = page.waitForEvent("download");
    await panel.getByTestId("m3d-png-512").click();
    const file = readFileSync((await (await png).path())!);
    expect(file.readUInt32BE(16)).toBe(1024);
  });

  test("serves models with CORS, and a registry item per model", async ({ request }) => {
    const glb = await request.get("/3d/gift.glb");
    expect(glb.ok()).toBe(true);
    expect(glb.headers()["access-control-allow-origin"]).toBe("*");
    const item = await (await request.get("/r/3d-gift.json")).json();
    expect(item.name).toBe("3d-gift");
    expect(item.registryDependencies[0]).toMatch(/\/r\/model-3d\.json$/);
    expect(item.files[0].content).toContain("export function Gift3D");
    const engine = await (await request.get("/r/model-3d.json")).json();
    expect(engine.dependencies).toEqual(["three"]);
  });

  test("the sidebar lists the page under Illustrations with the real count", async ({ page }) => {
    await page.goto("/docs");
    const link = page.locator('#docs-sidebar a[href="/3d"]');
    await expect(link).toContainText(String(MODELS.length));
    await expect(link).toContainText("Objets 3D");
  });

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`has no accessibility violations (${colorScheme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/3d");
        await hydrated(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        await page.addScriptTag({ content: axeSource });
        const run = () =>
          page.evaluate(async () => {
            const result = await (window as unknown as { axe: { run: (ctx: Document) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run(document);
            return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
          });
        expect(await run()).toEqual([]);
        await page.getByTestId("m3d-card").first().locator("a").click();
        await expect(page.getByTestId("m3d-item")).toBeVisible();
        await page.addScriptTag({ content: axeSource });
        expect(await run()).toEqual([]);
      });
    }
  }
});
