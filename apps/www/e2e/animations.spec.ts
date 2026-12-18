import { expect, test, type Page } from "@playwright/test";
import { MOTION_COUNT } from "../lib/motion/count";
import { MOTION_ANIMATIONS, MOTION_ITEMS } from "../lib/motion/meta";

const axePath = require.resolve("axe-core/axe.min.js");

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

const cards = (page: Page) => page.getByTestId("mo-card");

/** Waits until React owns the catalogue, so clicks are handled. */
async function hydrated(page: Page) {
  const button = page.getByTestId("collection-bar").locator("button");
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps")))).toBe(true);
}

test.describe("animations catalogue", () => {
  test("shows every animation live, grouped by family, and filters", async ({ page }) => {
    await page.goto("/animations");
    await hydrated(page);
    await expect(page.getByRole("heading", { level: 1, name: "Animations" })).toBeVisible();
    await expect(cards(page)).toHaveCount(MOTION_COUNT);
    await expect(page.getByTestId("mo-stage")).toHaveCount(MOTION_COUNT);
    const side = page.getByTestId("collection-panel");
    await expect(side.getByTestId("mo-family-all")).toContainText(String(MOTION_COUNT));
    const texte = MOTION_ANIMATIONS.filter((i) => i.family === "texte").length;
    await side.getByTestId("mo-family-texte").click();
    await expect(cards(page)).toHaveCount(texte);
    await expect(page).toHaveURL(/famille=texte/);
    await side.getByTestId("mo-family-all").click();
    await expect(cards(page)).toHaveCount(MOTION_COUNT);
  });

  test("opens on the family given in the URL", async ({ page }) => {
    await page.goto("/animations?famille=ia");
    await expect(cards(page)).toHaveCount(MOTION_ANIMATIONS.filter((i) => i.family === "ia").length);
  });

  test("replay plays a demo again from the start", async ({ page }) => {
    await page.goto("/animations?famille=nombres");
    const card = page.locator('[data-testid="mo-card"][data-slug="odometer"]');
    const column = card.locator('[data-slot="odometer"] [aria-hidden="true"] .flex-col').first();
    // The first digit of 48 960 rolls to 4: -40 %.
    await expect.poll(() => column.evaluate((el) => getComputedStyle(el).transform), { timeout: 5000 }).not.toBe("none");
    await card.getByTestId("mo-replay").click();
    await expect(card.getByTestId("mo-stage")).toHaveAttribute("data-run", "1");
    await expect(card.locator('[data-slot="odometer"] .sr-only')).toHaveText("48 960");
  });

  test("each card copies its install command and its code", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/animations");
    await hydrated(page);
    const card = page.locator('[data-testid="mo-card"][data-slug="marquee"]');
    await card.getByRole("button", { name: /^Installer .* copier la commande/ }).click();
    await expect(card.getByRole("button", { name: "Copié" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("pnpm dlx shadcn@latest add @dahomey/marquee");
    // The first button says « Copié » for a moment: wait until it is back.
    await expect(card.getByRole("button", { name: "Copié" })).toHaveCount(0, { timeout: 4000 });
    await card.getByRole("button", { name: /^Code de .* copier/ }).click();
    await expect(card.getByRole("button", { name: "Copié" })).toBeVisible();
    const code = await page.evaluate(() => navigator.clipboard.readText());
    expect(code).toContain("export function Marquee");
    expect(code).toContain('from "@/components/dahomey/motion/use-in-view"');
  });

  test("the marquee pauses under the pointer", async ({ page }) => {
    await page.goto("/animations?famille=defilement");
    const strip = page.locator('[data-testid="mo-card"][data-slug="marquee"] [data-slot="marquee"]').first();
    const track = strip.locator("> div").first();
    const x = () => track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
    const a = await x();
    await expect.poll(x).not.toBe(a);
    await strip.hover();
    await page.waitForTimeout(900);
    const b = await x();
    await page.waitForTimeout(400);
    expect(Math.abs((await x()) - b)).toBeLessThan(1);
  });

  test("the docs sidebar lists Animations et transitions under « Par source », with the real count", async ({ page }) => {
    await page.goto("/docs");
    const link = page.locator("#docs-sidebar").getByTestId("nav-group-par-source").getByRole("link", { name: /Animations et transitions/ });
    await expect(link).toContainText(String(MOTION_COUNT));
    await link.click();
    await expect(page).toHaveURL(/\/animations$/, { timeout: 15_000 });
  });
});

test.describe("animation page", () => {
  test("every item has its page with a live demo", async ({ page }) => {
    test.setTimeout(180_000);
    for (const item of MOTION_ITEMS) {
      await page.goto(`/animations/${item.slug}`);
      await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
      await expect(page.getByTestId("mo-stage")).toBeVisible();
      await expect(page.getByTestId("mo-install")).toContainText(`@dahomey/${item.slug}`);
    }
  });

  test("shows install, code with its project path, example, API and accessibility", async ({ page }) => {
    await page.goto("/animations/odometer");
    await expect(page.getByTestId("mo-install")).toHaveText("$ pnpm dlx shadcn@latest add @dahomey/odometer");
    await page.getByRole("tab", { name: "Code" }).click();
    await expect(page.getByTestId("mo-file-target")).toHaveText("components/dahomey/motion/odometer.tsx");
    await page.getByRole("button", { name: "format-number.ts" }).click();
    await expect(page.getByTestId("mo-file-target")).toHaveText("components/dahomey/motion/format-number.ts");
    await expect(page.getByRole("heading", { name: "Exemple" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "API" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Accessibilité" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Fil d'Ariane" }).locator('[aria-current="page"]')).toHaveText("Compteur à rouleaux");
  });

  test("the route transition swaps the page through the View Transitions API", async ({ page }) => {
    await page.goto("/animations/route-transition");
    await hydrated(page);
    const stage = page.getByTestId("mo-stage");
    await page.evaluate(() => {
      const doc = document as Document & { startViewTransition?: (cb: () => unknown) => unknown };
      const original = doc.startViewTransition!.bind(doc);
      (window as unknown as { vtCalls: number }).vtCalls = 0;
      doc.startViewTransition = (cb) => {
        (window as unknown as { vtCalls: number }).vtCalls += 1;
        return original(cb);
      };
    });
    await stage.getByRole("button", { name: "Thèmes" }).click();
    await expect(stage.getByText("Dix palettes, en clair et en sombre.")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { vtCalls: number }).vtCalls)).toBe(1);
    await expect(stage.getByRole("button", { name: "Thèmes" })).toHaveAttribute("aria-current", "page");
  });

  test("the active marker follows the current item", async ({ page }) => {
    await page.goto("/animations/active-marker");
    await hydrated(page);
    const stage = page.getByTestId("mo-stage");
    await stage.getByRole("button", { name: "Thèmes" }).click();
    await page.mouse.move(0, 0);
    await expect(stage.locator('[data-slot="active-marker-indicator"]')).toHaveCount(1);
    await expect(stage.getByRole("button", { name: "Thèmes" }).locator('[data-slot="active-marker-indicator"]')).toHaveCount(1);
  });

  test("the custom cursor follows the mouse and becomes a label over data-cursor", async ({ page }) => {
    await page.goto("/animations/custom-cursor");
    await hydrated(page);
    const stage = page.getByTestId("mo-stage");
    const link = stage.getByRole("link", { name: /Projet/ });
    await stage.hover();
    await link.hover();
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2 + 4, box.y + box.height / 2 + 4, { steps: 3 });
    const cursor = page.locator('[data-slot="custom-cursor"]');
    await expect(cursor).toHaveAttribute("data-mode", "label");
    await expect(cursor).toContainText("Voir");
    await stage.getByRole("textbox", { name: "Ton nom" }).hover();
    await expect(cursor).toHaveAttribute("data-mode", "text");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("numbers do not roll, strips stand still, the cursor stays the system one", async ({ page }) => {
    await page.goto("/animations");
    await expect(page.locator('[data-slug="odometer"] [data-slot="odometer"] .flex-col')).toHaveCount(0);
    const strip = page.locator('[data-slug="marquee"] [data-slot="marquee"]').first();
    await expect(strip).toHaveAttribute("tabindex", "0");
    await page.goto("/animations/custom-cursor");
    await page.getByTestId("mo-stage").getByRole("link", { name: /Projet/ }).hover();
    await expect(page.locator('[data-slot="custom-cursor"]')).toHaveCount(0);
  });
});

for (const scheme of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`no axe violations, ${scheme}, ${width}px`, async ({ browser }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 } });
      const page = await context.newPage();
      for (const path of ["/animations", "/animations/odometer", "/animations/route-transition"]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
        // Entrances and the streaming demo settle first: axe reads colours mid-fade otherwise.
        await page.waitForTimeout(6500);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await context.close();
    });
  }
}
