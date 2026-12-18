import { expect, test, type Page } from "@playwright/test";

const viewTab = (page: Page, name: string) => page.getByRole("tablist", { name: "Affichage" }).getByRole("tab", { name });
/** Opens an item page and waits for React to hydrate it. */
async function open(page: Page, name: string) {
  await page.goto(`/docs/components/${name}`);
  await page.locator('[data-testid="circuit"][data-ready]').waitFor({ state: "attached" });
}

const installTab = (page: Page, name: string) =>
  page.getByRole("tablist", { name: "Installation" }).getByRole("tab", { name });

test.describe("item page", () => {
  test("editing the demo updates the preview, and « Réinitialiser » restores it", async ({ page }) => {
    await open(page, "button");
    await viewTab(page, "Code").click();

    const editor = page.getByTestId("code-editor");
    await expect(editor).toBeVisible();
    const line = editor.locator(".cm-line", { hasText: /^\s*Continuer$/ });
    await line.click();
    await page.keyboard.press("End");
    for (let i = 0; i < "Continuer".length; i++) await page.keyboard.press("Backspace");
    await page.keyboard.type("Envoyer");

    const stage = page.getByTestId("preview-stage");
    await expect(stage.getByRole("button", { name: /^Envoyer/ })).toBeVisible();
    await expect(stage.getByRole("button", { name: /^Continuer/ })).toHaveCount(0);

    await viewTab(page, "Aperçu").click();
    await expect(stage.getByRole("button", { name: /^Envoyer/ })).toBeVisible();

    await viewTab(page, "Code").click();
    await page.getByRole("button", { name: "Réinitialiser" }).click();
    await expect(editor).toContainText("Continuer");
    await expect(editor).not.toContainText("Envoyer");
    await expect(stage.getByRole("button", { name: /^Continuer/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Réinitialiser" })).toBeDisabled();
  });

  test("a compile error is shown without breaking the page", async ({ page }) => {
    await open(page, "badge");
    await viewTab(page, "Code").click();
    const editor = page.getByTestId("code-editor");
    await editor.locator(".cm-line").first().click();
    await page.keyboard.press("Home");
    await page.keyboard.type("<<<");
    const alert = page.locator(".dh-canvas [role=alert]");
    await expect(alert).toBeVisible();
    // The demo stays on screen while the error is shown.
    await expect(page.getByTestId("preview-stage").getByText("Principal")).toBeVisible();
    await page.getByRole("button", { name: "Réinitialiser" }).click();
    await expect(alert).toHaveCount(0);
  });

  test("« Prompt IA » then « Copier » puts the prompt in the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "button");
    await installTab(page, "Prompt IA").click();
    await page.getByRole("button", { name: "Copier le prompt" }).click();
    await expect(page.getByRole("button", { name: "Copié" })).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain("@dahomey/button");
    expect(clipboard).toContain("#c4521a");
    expect(clipboard).toContain("sans ombre ni dégradé");
    expect(clipboard).toBe(await page.getByTestId("ai-prompt").innerText());
  });

  test("the package manager changes the install command", async ({ page }) => {
    await open(page, "button");
    const command = page.getByTestId("install-command");
    await expect(command).toHaveText("$ pnpm dlx shadcn@latest add @dahomey/button");
    await page.getByRole("radio", { name: "bun", exact: true }).click();
    await expect(command).toHaveText("$ bunx --bun shadcn@latest add @dahomey/button");
    await expect(page.getByRole("link", { name: "Déclare le registre @dahomey" })).toHaveAttribute("href", "/docs/installation#declarer-le-registre");
    await page.getByRole("switch", { name: "URL complète, sans configuration" }).click();
    await expect(command).toHaveText("$ bunx --bun shadcn@latest add https://design.dahomey.dev/r/button.json");
    await page.getByRole("radio", { name: "npm", exact: true }).click();
    await expect(command).toHaveText("$ npx shadcn@latest add https://design.dahomey.dev/r/button.json");
  });

  test("arrow keys move through the package managers", async ({ page }) => {
    await open(page, "button");
    const command = page.getByTestId("install-command");
    const pnpm = page.getByRole("radio", { name: "pnpm", exact: true });
    await pnpm.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "npm", exact: true })).toBeFocused();
    await expect(command).toHaveText("$ npx shadcn@latest add @dahomey/button");
    await page.keyboard.press("End");
    await expect(page.getByRole("radio", { name: "bun", exact: true })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowRight");
    await expect(pnpm).toBeFocused();
    await expect(pnpm).toHaveAttribute("tabindex", "0");
  });

  test("scrolling to « Installation » lights its circuit node", async ({ page }) => {
    await open(page, "button");
    const node = page.locator('[data-node="installation"]');
    await expect(node).not.toHaveAttribute("data-active");
    await page.evaluate(() => document.getElementById("installation")!.scrollIntoView({ block: "start" }));
    await expect(node).toHaveAttribute("data-active", "true");
    await expect(page.locator('[data-node="apercu"]')).toHaveAttribute("data-lit", "true");
    await expect(page.getByRole("navigation", { name: "Sur cette page" }).getByRole("link", { name: "Installation" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("the circuit is still under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "button");
    const styles = await page.evaluate(() => ({
      spark: getComputedStyle(document.querySelector(".dh-circuit-spark")!).display,
      trace: getComputedStyle(document.querySelector(".dh-circuit-lit")!).transitionProperty,
    }));
    expect(styles.spark).toBe("none");
    expect(styles.trace).toBe("none");
  });

  test("clicking a short last section in the circuit keeps it lit", async ({ page }) => {
    await open(page, "button");
    const toc = page.getByRole("navigation", { name: "Sur cette page" });
    await toc.getByRole("link", { name: "Accessibilité" }).click();
    await expect(page.locator('[data-node="accessibilite"]')).toHaveAttribute("data-active", "true");
    await page.waitForTimeout(1200);
    await expect(page.locator('[data-node="accessibilite"]')).toHaveAttribute("data-active", "true");
  });

  test("a theme card applies its theme and shows « Actif »", async ({ page }) => {
    await open(page, "button");
    const kente = page.getByRole("button", { name: /^Kente\b/ });
    await kente.click();
    await expect(page.locator("html")).toHaveAttribute("data-preset", "kente");
    await expect(kente).toHaveAttribute("aria-pressed", "true");
    await expect(kente).toContainText("Actif");
    await expect(page.getByRole("button", { name: /^Latérite\b/ })).toHaveAttribute("aria-pressed", "false");
    await installTab(page, "Prompt IA").click();
    await expect(page.getByTestId("ai-prompt")).toContainText("#238052");
  });

  test("Avatar Dù has its own page, sections and real source", async ({ page }) => {
    await open(page, "avatar-du");
    await expect(page.getByRole("heading", { level: 1, name: "Avatar Dù" })).toBeVisible();
    await expect(page.getByTestId("preview-stage").getByRole("img", { name: "Sêssi Kakpo" }).first()).toBeVisible();
    await installTab(page, "Code").click();
    await expect(page.getByText("export function AvatarDu").first()).toBeVisible();
  });

  test("an item without a section hides it from the page and the circuit", async ({ page }) => {
    await open(page, "table");
    await expect(page.locator("#variantes")).toHaveCount(0);
    await expect(page.locator('[data-node="variantes"]')).toHaveCount(0);
    await expect(page.locator('[data-node="accessibilite"]')).toHaveCount(1);
  });
});

test.describe("item page in the docs shell", () => {
  test("shows the sidebar, a breadcrumb and one <main>", async ({ page }) => {
    await open(page, "button");
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Fil d'Ariane" }).getByText("Button")).toHaveAttribute("aria-current", "page");
    // The component's page lights the sub-section it is filed in.
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /^Boutons/ }).first()).toHaveAttribute("aria-current", "page");
  });

  test("the Orbe Ifa page leads to its state pages, which keep « Orbes et présence » active", async ({ page }) => {
    await open(page, "orb");
    await page.locator("#variantes").getByRole("link", { name: "sleeping" }).click();
    await expect(page).toHaveURL(/\/docs\/components\/orb-sleeping$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /^Orbes et présence/ }).first()).toHaveAttribute("aria-current", "page");
  });
});
