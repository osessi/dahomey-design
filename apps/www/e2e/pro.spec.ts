import { expect, test } from "@playwright/test";

// The e2e server runs without RESEND_* or STRIPE_* keys.

test("pro page shows the offer and a notice instead of the waitlist form", async ({ page }) => {
  await page.goto("/pro");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Ta marque/);
  await expect(page.getByText("Inscriptions bientôt ouvertes")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Adresse e-mail" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Acheter/ })).toHaveCount(0);
});

test("pro rosettes draw in when they enter the viewport", async ({ page }) => {
  await page.goto("/pro");
  const badges = page.getByRole("list", { name: "Ce que contient Pro" }).locator("svg.dh-vb");
  await expect(badges).toHaveCount(4);
  for (const badge of await badges.all()) await expect(badge).toHaveAttribute("data-state", "on");
  const first = badges.first();
  expect(await first.evaluate((el) => getComputedStyle(el).animationName)).toBe("dh-vb-in");
  // The check finishes drawn.
  await expect
    .poll(() => first.locator(".dh-vb-check").evaluate((el) => getComputedStyle(el).strokeDashoffset))
    .toMatch(/^0(px)?$/);
});

test("pro rosettes are still under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pro");
  const first = page.getByRole("list", { name: "Ce que contient Pro" }).locator("svg.dh-vb").first();
  await expect(first).toHaveAttribute("data-state", "on");
  const style = await first.evaluate((el) => ({
    animation: getComputedStyle(el).animationName,
    opacity: getComputedStyle(el).opacity,
    dash: getComputedStyle(el.querySelector(".dh-vb-check")!).strokeDashoffset,
  }));
  expect(style).toEqual({ animation: "none", opacity: "1", dash: expect.stringMatching(/^0(px)?$/) });
});

test("pro palette pickers recolour the page and reset", async ({ page }) => {
  await page.goto("/pro");
  // Under load the first fill can land before hydration: fill again until the page reacts.
  await expect(async () => {
    await page.getByLabel("Couleur primaire").fill("#112233");
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue("--primary"))).toBe("#112233");
  }).toPass({ timeout: 10_000 });
  await expect(page.getByText("#112233")).toBeVisible();
  await page.getByRole("button", { name: "Réinitialiser" }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--primary"))).toBe("");
});

test("confirmation link fails closed without keys and never shows a button", async ({ page }) => {
  await page.goto("/pro/confirm?token=anything");
  await expect(page.getByText("Inscriptions momentanément indisponibles.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirmer mon inscription" })).toHaveCount(0);
});

test("privacy notice is reachable", async ({ page }) => {
  await page.goto("/confidentialite");
  await expect(page.getByRole("heading", { level: 1, name: "Confidentialité" })).toBeVisible();
  await expect(page.getByRole("link", { name: "profil GitHub" })).toHaveAttribute("href", "https://github.com/osessi");
});
