import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** The languages checked end to end: the default, a Latin one, the right-to-left one, a CJK one and Fon. */
const LANGS = [
  { code: "fr", tag: "fr", dir: "ltr", prefix: "", heading: "Des interfaces" },
  { code: "en", tag: "en", dir: "ltr", prefix: "/en", heading: "Interfaces" },
  { code: "ar", tag: "ar", dir: "rtl", prefix: "/ar", heading: "واجهات" },
  { code: "zh", tag: "zh-Hans", dir: "ltr", prefix: "/zh", heading: "界面" },
  // The new home page is not translated into Fon yet: its title falls back to French.
  { code: "fon", tag: "fon", dir: "ltr", prefix: "/fon", heading: "Des interfaces" },
] as const;

/** Home, a catalogue page, a usage sub-section of the sidebar and an item page (French paths). */
const USAGE = "/catalogue/formulaires/interrupteurs-et-bascules";
const PAGES = ["/", "/collections/beui", USAGE, "/docs/components/button"] as const;
const HREFLANGS = ["fr", "en", "es", "pt", "de", "it", "ar", "zh-Hans", "ja", "hi", "sw", "yo", "ha", "fon", "x-default"];

const url = (prefix: string, path: string) => (path === "/" ? prefix || "/" : `${prefix}${path}`);

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx?: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    // Imported previews are third-party scenes shown as live samples; the page around them is ours.
    // The home's theme tiles draw each theme's own colours in a decorative, aria-hidden sample.
    const { violations } = await axe.run({ exclude: [["[data-testid=imported-preview]"], [".home-theme [aria-hidden=true]"]] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

for (const lang of LANGS) {
  test.describe(`site in ${lang.code}`, () => {
    test(`home, catalogue and item pages carry lang, dir and every hreflang (${lang.code})`, async ({ page }) => {
      for (const path of PAGES) {
        await page.goto(url(lang.prefix, path));
        const html = page.locator("html");
        await expect(html).toHaveAttribute("lang", lang.tag);
        await expect(html).toHaveAttribute("dir", lang.dir);
        const links = page.locator('head link[rel="alternate"][hreflang]');
        expect((await links.evaluateAll((ls) => ls.map((l) => l.getAttribute("hreflang")))).sort()).toEqual([...HREFLANGS].sort());
        const self = await page.locator(`head link[rel="alternate"][hreflang="${lang.tag}"]`).getAttribute("href");
        expect(new URL(self!).pathname).toBe(url(lang.prefix, path));
        const fallback = await page.locator('head link[rel="alternate"][hreflang="x-default"]').getAttribute("href");
        expect(new URL(fallback!).pathname).toBe(path);
      }
    });

    test(`the interface is in ${lang.code}, and the selector lists every language (${lang.code})`, async ({ page }) => {
      await page.goto(url(lang.prefix, "/"));
      await expect(page.getByRole("heading", { level: 1 })).toContainText(lang.heading);
      await page.getByTestId("language-menu").click();
      const items = page.getByRole("menuitemradio");
      await expect(items).toHaveCount(14);
      await expect(page.getByRole("menuitemradio", { checked: true })).toHaveAttribute("hreflang", lang.tag);
      // The selector keeps the page: from the home of one language to the home of another.
      await expect(page.getByRole("menuitemradio", { name: "Fɔngbè" })).toHaveAttribute("href", "/fon");
      await expect(page.getByRole("menuitemradio", { name: "Français" })).toHaveAttribute("href", "/");
    });

    test(`docs links stay in ${lang.code}`, async ({ page }) => {
      await page.goto(url(lang.prefix, "/docs/components/button"));
      const nav = page.locator("#docs-sidebar");
      await expect(nav).toHaveAttribute("aria-label", /.+/);
      const link = nav.locator(`a[href$="${USAGE}"]`).first();
      await expect(link).toHaveAttribute("href", url(lang.prefix, USAGE));
      await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible();
    });

    for (const mode of ["dark", "light"] as const) {
      for (const width of [1280, 390]) {
        test(`no axe violations on the three pages (${lang.code}, ${mode}, ${width}px)`, async ({ browser }) => {
          test.setTimeout(120_000);
          // Reduced motion: the checks read the settled page, not a fade halfway through.
          const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
          await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
          const page = await context.newPage();
          for (const path of PAGES) {
            await page.goto(url(lang.prefix, path));
            await expect(page.locator("h1").first()).toBeVisible();
            expect(await axeViolations(page), `${lang.code} ${path}`).toEqual([]);
          }
          await context.close();
        });
      }
    }
  });
}

test("Arabic mirrors the docs shell: the sidebar sits on the right", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto("/ar/docs/components/button");
  const box = await page.locator("#docs-sidebar").boundingBox();
  expect(box!.x).toBeGreaterThan(640);
  await page.goto("/docs/components/button");
  const fr = await page.locator("#docs-sidebar").boundingBox();
  expect(fr!.x).toBeLessThan(40);
  await context.close();
});

test("a usage sub-section is named in the reader's language, in its heading and in the sidebar", async ({ page }) => {
  await page.goto(`/en${USAGE}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Switches and toggles");
  const row = page.locator("#docs-sidebar").locator(`a[href="/en${USAGE}"]`);
  await expect(row).toHaveAttribute("aria-current", "page");
  await expect(row).toContainText("Switches and toggles");
  await expect(page.locator("#docs-sidebar").getByTestId("nav-group-formulaires")).toContainText("Forms");
  await page.goto(`/ar${USAGE}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("المفاتيح والمبدّلات");
  await page.goto(USAGE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Interrupteurs et bascules");
});

test("the old family pages redirect to their usage page, in every language", async ({ page }) => {
  await page.goto("/collections/effets-animes");
  await expect(page).toHaveURL(/\/catalogue\/animations\/effets-animes$/);
  await page.goto("/fon/collections/effets-animes");
  await expect(page).toHaveURL(/\/fon\/catalogue\/animations\/effets-animes$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fon");
});

test("an unknown address answers 404 in the visitor's language", async ({ page }) => {
  const response = await page.goto("/en/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn't exist.");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
