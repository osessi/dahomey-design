import { expect, type Page, test } from "@playwright/test";

/** Resolves once React has hydrated the page (its props sit on the DOM nodes). */
async function hydrated(page: Page) {
  const button = page.getByRole("button", { name: "Copier" }).first();
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))))
    .toBe(true);
}

test("the bar's search field opens the site search", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("combobox", { name: "Rechercher" });
  await expect(async () => {
    await page.locator("[data-site-header] .dd-search button").click();
    await expect(input).toBeFocused({ timeout: 500 });
  }).toPass();
  await input.fill("loader");
  await expect(page.getByRole("option", { name: /Fa Loader/ }).first()).toBeVisible();
});

test("the contact links open the contact dialog", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  await page.locator("[data-site-header]").getByRole("button", { name: "Menu", exact: true }).click();
  await page.locator("[data-site-header]").getByRole("button", { name: /^Contact/ }).last().click();
  await expect(page.getByRole("dialog", { name: "Parlons de ton projet." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Parlons de ton projet." })).toBeHidden();
});

test("theme cards recolour the whole page", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());
  expect(await primary()).toBe("#c4521a");

  const themes = page.locator("#themes").getByRole("group", { name: "Thèmes" });
  const kente = themes.getByRole("button", { name: /^Kente/ });
  await kente.click();
  await expect(kente).toHaveAttribute("aria-pressed", "true");
  await expect(kente.getByText("actif")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-preset", "kente");
  expect(await primary()).toBe("#238052");
  // Only one card is active.
  await expect(themes.getByText("actif", { exact: true })).toHaveCount(1);
});

test("hero counters and the catalogue come from the usage tree", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("#top");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Des interfacesqui ont une âme.");
  for (const label of ["Éléments installables", "Icônes", "Ressources", "Prix de la base"]) await expect(hero.locator("dl")).toContainText(label);
  await expect(page.locator("#catalogue ul.grid > li")).toHaveCount(6);
});

test("Ifa's scene moves from listening to consulting to speaking", async ({ page }) => {
  await page.goto("/");
  const state = page.getByTestId("orb-state");
  await expect(state).toHaveText("orb-listening", { timeout: 8_000 });
  await expect(state).toHaveText("orb-consulting", { timeout: 8_000 });
  await expect(state).toHaveText("orb-speaking", { timeout: 8_000 });
  await expect(page.getByTestId("ifa-answer").getByRole("link")).toHaveText(/^@dahomey\//);
});

test("the still orb shows first; three.js loads at the first interaction", async ({ page }) => {
  const orbChunks: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") orbChunks.push(r.url());
  });
  await page.goto("/");
  const orb = page.locator(".home-orb");
  // The still orb is a frame rendered from the live orb, in the theme's colours.
  const still = orb.locator('[data-orb-still="image"] img');
  await expect(still).toBeVisible();
  await expect(still).toHaveAttribute("src", /^\/orb\/stills\/speaking-c4521a-6f60e6\.webp$/);
  await expect(orb.locator("button")).toHaveCount(0);
  // three.js is not in the first load: none of the page's first scripts holds it.
  const first = [...new Set(orbChunks)];
  const bodies = await Promise.all(first.map((url) => page.request.get(url).then((r) => r.text())));
  expect(bodies.some((js) => js.includes("WebGLRenderer"))).toBe(false);
  await page.mouse.move(600, 300);
  await expect(orb.locator("button")).toHaveCount(1, { timeout: 10_000 });
  // The live orb crossfades in over the still, then the still goes.
  await expect(orb).toHaveAttribute("data-orb-lazy", "live", { timeout: 10_000 });
  await expect(orb.locator("[data-orb-still]")).toHaveCount(0);
  await expect(orb.locator("canvas")).toHaveCount(1);
});

test("the still orb follows the theme", async ({ page }) => {
  // Reduced motion keeps the still after the click.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await hydrated(page);
  await page.getByRole("group", { name: "Thèmes" }).getByRole("button", { name: /^Kente/ }).click();
  await expect(page.locator('.home-orb [data-orb-still="image"] img')).toHaveAttribute("src", /-238052-d4542f\.webp$/);
});

test("three.js preloads once the page has settled, without any interaction", async ({ page }) => {
  const scripts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });
  await page.goto("/");
  await page.waitForLoadState("load");
  const atLoad = scripts.length;
  await expect.poll(() => scripts.length, { timeout: 10_000 }).toBeGreaterThan(atLoad);
  // Loaded, not shown: the still stays until the first interaction.
  await expect(page.locator(".home-orb button")).toHaveCount(0);
});

test("reduced motion: still scene, static orb", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /mettre la démonstration en pause/i })).toHaveCount(0);
  await page.mouse.move(600, 300);
  await expect(page.locator(".home-orb [data-orb-still]")).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".home-orb canvas")).toHaveCount(0);
  const state = await page.getByTestId("orb-state").textContent();
  await page.waitForTimeout(2500);
  expect(await page.getByTestId("orb-state").textContent()).toBe(state);
});

test("no horizontal scroll on a 390px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("footer credits the author", async ({ page }) => {
  await page.goto("/");
  const credit = page.getByRole("contentinfo").getByRole("link", { name: "Sêssi Olivier KAKPO" });
  await expect(credit).toHaveAttribute("href", "https://github.com/osessi");
  await expect(page.getByRole("contentinfo")).toContainText("Créé par Sêssi Olivier KAKPO");
});

test("the Fa sign walk runs only on screen and stops with the hero pause", async ({ page }) => {
  await page.goto("/");
  await hydrated(page);
  const walk = page.getByTestId("fa-walk");
  const sign = () => walk.getAttribute("data-sign");
  // Below the fold: still.
  const first = await sign();
  await page.waitForTimeout(2200);
  expect(await sign()).toBe(first);
  // On screen: it walks.
  await walk.scrollIntoViewIfNeeded();
  await expect.poll(sign, { timeout: 5_000 }).not.toBe(first);
  // Paused from the hero scene: still again.
  await page.getByRole("button", { name: "Mettre la démonstration en pause" }).click();
  const held = await sign();
  await page.waitForTimeout(2200);
  expect(await sign()).toBe(held);
});

test("the Pro section lists exactly the Pro offer", async ({ page }) => {
  await page.goto("/");
  const pro = page.locator("#pro");
  for (const title of ["Palette sur mesure", "Éléments Pro", "Mises à jour", "Support"]) await expect(pro).toContainText(title);
  await expect(pro).not.toContainText("3D");
  await expect(pro).not.toContainText("Licence commerciale");
});
