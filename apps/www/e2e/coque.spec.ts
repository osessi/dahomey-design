import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { APP_ITEMS } from "../lib/app/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.use({ locale: "fr-FR" });

test("the sidebar lists the collection with its real count, and every item has its page", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/coque");
  await expect(page.locator("#docs-sidebar").getByRole("link", { name: new RegExp(`^Coque et réglages\\s*${APP_ITEMS.length}`) })).toBeVisible();
  for (const item of APP_ITEMS) {
    await page.goto(`/coque/${item.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: item.title })).toBeVisible();
    await expect(page.getByTestId("app-install")).toHaveText(new RegExp(`@dahomey/${item.slug}$`));
  }
});

test("the shell folds to a rail with Ctrl+B, the bell marks everything read, pages change in place", async ({ page }) => {
  await page.goto("/coque");
  const demo = page.getByTestId("coque-demo");
  await expect(demo.getByRole("button", { name: "Replier la barre de l'espace" })).toBeVisible();
  await demo.getByRole("link", { name: "Accueil" }).focus();
  await page.keyboard.press("Control+b");
  await expect(demo.getByRole("button", { name: "Déplier la barre de l'espace" })).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Control+b");
  await demo.getByRole("button", { name: /^Notifications, 3 non lues/ }).click();
  await page.getByRole("button", { name: "Tout marquer comme lu" }).click();
  await expect(demo.getByRole("button", { name: "Notifications" })).toBeVisible();
  await page.keyboard.press("Escape");
  await demo.getByRole("link", { name: "Équipe" }).click();
  await expect(demo.getByRole("link", { name: "Équipe" })).toHaveAttribute("aria-current", "page");
  await expect(demo.getByRole("heading", { name: "Membres" })).toBeVisible();
});

test("the shell becomes a drawer on a phone, closed by following a link", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "fr-FR" });
  const page = await ctx.newPage();
  await page.goto("/coque/app-shell");
  const preview = page.getByTestId("app-preview");
  await preview.getByRole("button", { name: "Afficher la navigation de l'espace" }).click();
  const drawer = page.getByRole("dialog", { name: "Navigation de l'espace" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("link", { name: "Projets" }).click();
  await expect(drawer).toHaveCount(0);
  await ctx.close();
});

test("an API key's secret is shown once", async ({ page }) => {
  await page.goto("/coque/api-keys");
  const preview = page.getByTestId("app-preview");
  await preview.getByRole("button", { name: "Créer une clé" }).click();
  await page.getByRole("textbox", { name: "Nom" }).fill("Make, relances");
  await page.getByRole("checkbox").first().click();
  await page.getByRole("button", { name: "Créer la clé" }).click();
  const secret = (await page.locator("[data-secret]").textContent()) ?? "";
  expect(secret).toMatch(/^dh_live_\w{32}$/);
  await page.getByRole("button", { name: "C'est noté" }).click();
  await expect(page.getByText(secret)).toHaveCount(0);
  await expect(preview.getByText("Make, relances")).toBeVisible();
});

test("the one-time code takes a paste, refuses a wrong code and accepts the right one", async ({ page }) => {
  await page.goto("/coque/otp-input");
  const field = page.getByTestId("app-preview").getByRole("textbox", { name: "Code reçu par SMS" });
  await field.fill("111111");
  await expect(page.getByTestId("app-preview").getByRole("alert")).toHaveText(/ne correspond pas/);
  await field.fill("48 26 15");
  await expect(page.getByRole("status").filter({ hasText: "Numéro vérifié" })).toBeVisible();
});

test("the onboarding walks its stages and ends on the success burst", async ({ page }) => {
  await page.goto("/coque/onboarding-steps");
  const preview = page.getByTestId("app-preview");
  await expect(preview.getByRole("button", { name: /^Continuer/ })).toBeDisabled();
  await preview.getByRole("textbox", { name: "Nom de l'entreprise" }).fill("Atelier Ganvié");
  await preview.getByRole("button", { name: /^Continuer/ }).click();
  await expect(preview.getByRole("heading", { name: "Que fais-tu ?" })).toBeFocused();
  await preview.getByRole("button", { name: /^Continuer/ }).click();
  await preview.getByRole("button", { name: "Passer" }).click();
  await preview.getByRole("button", { name: "Terminer" }).click();
  await expect(preview.getByRole("status").filter({ hasText: "Atelier Ganvié est prêt" })).toBeVisible();
});

for (const scheme of ["dark", "light"] as const)
  for (const width of [1280, 390])
    test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, locale: "fr-FR" });
      const page = await ctx.newPage();
      for (const path of ["/coque", "/coque/notification-preferences", "/coque/team-members", "/coque/audit-log", "/coque/webhooks"]) {
        await page.goto(path);
        await page.waitForTimeout(800);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await ctx.close();
    });
