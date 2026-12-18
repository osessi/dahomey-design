import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.use({ locale: "fr-FR", permissions: ["microphone"], launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] } });

test("the demo assistant streams a scripted answer with a tool, sources and feedback", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/ia");
  const demo = page.getByTestId("ia-assistant");
  await demo.getByRole("button", { name: "/recherche Le royaume du Dahomey" }).click();
  await expect(demo.getByRole("button", { name: "Arrêter la réponse" })).toBeVisible();
  await expect(demo.locator('[data-slot="tool-call"][data-status="done"]')).toBeVisible({ timeout: 30_000 });
  await expect(demo.getByRole("link", { name: /^Source 1 :/ }).first()).toBeVisible({ timeout: 40_000 });
  await expect(demo.getByRole("button", { name: "Envoyer" })).toBeVisible({ timeout: 40_000 });
  await demo.getByRole("button", { name: "Bonne réponse" }).click();
  await expect(demo.getByRole("button", { name: "Bonne réponse" })).toHaveAttribute("aria-pressed", "true");
});

test("slash commands: arrows, Enter makes a chip, Backspace takes it back", async ({ page }) => {
  await page.goto("/ia/ai-composer");
  const box = page.getByTestId("ia-preview").getByRole("textbox", { name: "Message" });
  await box.click();
  await box.pressSequentially("/re");
  await expect(page.getByRole("listbox", { name: "Commandes" }).getByRole("option")).toHaveCount(2);
  await expect(page.getByRole("option", { name: /Résumer/ })).toHaveAttribute("aria-selected", "true");
  await box.press("ArrowDown");
  await expect(page.getByRole("option", { name: /Rechercher/ })).toHaveAttribute("aria-selected", "true");
  await box.press("ArrowUp");
  await box.press("Enter");
  await expect(page.getByRole("button", { name: "Retirer la commande Résumer" })).toBeVisible();
  await box.press("Backspace");
  await expect(page.getByRole("button", { name: "Retirer la commande Résumer" })).toHaveCount(0);
});

test("dictation shows the live microphone strip, then the transcript", async ({ page }) => {
  await page.goto("/ia/ai-composer");
  const preview = page.getByTestId("ia-preview");
  await preview.getByRole("button", { name: "Dicter" }).click();
  await expect(preview.locator('[data-slot="live-waveform"]')).toBeVisible();
  await page.waitForTimeout(800);
  await preview.getByRole("button", { name: "Arrêter et transcrire" }).click();
  await expect(preview.getByRole("textbox", { name: "Message" })).toHaveValue(/royaume du Dahomey/);
});

for (const scheme of ["dark", "light"] as const)
  for (const width of [1280, 390])
    test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, locale: "fr-FR" });
      const page = await ctx.newPage();
      for (const path of ["/ia", "/ia/chat-thread", "/ia/agent-picker"]) {
        await page.goto(path);
        await page.waitForTimeout(800);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await ctx.close();
    });
