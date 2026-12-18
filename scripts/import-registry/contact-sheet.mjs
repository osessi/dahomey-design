// Contact sheets of an imported source: every item live, one image per category, dark and light.
//   node scripts/import-registry/contact-sheet.mjs <source> <out-dir> [--port 3136] [--width 1280]
// Needs a server of the built site on the port (next start). Prints the files it wrote.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "../../apps/www");
const { chromium } = createRequire(join(www, "package.json"))("@playwright/test");

const [id, out] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const opt = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const port = opt("port", "3136");
const width = Number(opt("width", "1280"));
const only = opt("category", null);
// `--tall`: the viewport grows to the whole grid, so scenes that start when scrolled into view all play.
const tall = process.argv.includes("--tall");
if (!id || !out) throw new Error("usage: contact-sheet.mjs <source> <out-dir> [--port 3136] [--width 1280] [--category id]");

const meta = JSON.parse(readFileSync(join(www, "lib/imported", id, "meta.json"), "utf8"));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const written = [];
const errors = [];
for (const mode of ["dark", "light"]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await context.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`${mode}: ${e.message}`));
  for (const category of meta.categories.filter((c) => !only || c.id === only)) {
    await page.goto(`http://localhost:${port}/collections/${meta.page.route}?planche&categorie=${category.id}`, { waitUntil: "load" });
    const grid = page.getByTestId("imported-grid");
    await page.waitForFunction((n) => document.querySelectorAll("[data-testid=imported-card]").length === n, category.count, { timeout: 60_000 });
    await page
      .waitForFunction(() => [...document.querySelectorAll("[data-testid=imported-preview]")].every((p) => p.hasAttribute("data-ready") || p.textContent), null, { timeout: 60_000 })
      .catch(() => errors.push(`${mode} ${category.id}: some previews did not load`));
    if (tall) {
      const bottom = await grid.evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
      await page.setViewportSize({ width, height: Math.min(16000, Math.ceil(bottom) + 40) });
    }
    await page.waitForTimeout(2500); // let the animations run into a visible frame
    const file = join(out, `${id}-${category.id}-${mode}.png`);
    await grid.screenshot({ path: file, animations: "allow" });
    const broken = await page.locator("[data-testid=imported-preview]", { hasText: "Aperçu indisponible" }).evaluateAll((els) => els.map((e) => e.closest("[data-slug]")?.getAttribute("data-slug")));
    if (broken.length) errors.push(`${mode} ${category.id}: no preview for ${broken.join(", ")}`);
    written.push(file);
    if (tall) await page.setViewportSize({ width, height: 900 });
  }
  await context.close();
}
await browser.close();
console.log(written.join("\n"));
if (errors.length) console.log(`\nproblems:\n${[...new Set(errors)].join("\n")}`);
