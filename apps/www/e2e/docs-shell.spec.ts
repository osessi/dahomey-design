import { expect, test } from "@playwright/test";
import { getItem } from "../lib/registry/index";

test.describe("docs shell", () => {
  test("sidebar counters add up: each section is the sum of its rows, « Tout » the sum of the installable sections", async ({ page }) => {
    await page.goto("/docs");
    const sidebar = page.getByRole("complementary", { name: "Navigation de la documentation" });
    const sections = await sidebar.locator('nav section[data-testid^="nav-group-"]').evaluateAll((els) =>
      els.map((el) => ({
        id: el.getAttribute("data-testid"),
        count: Number(el.querySelector("h2 span")?.textContent ?? "0"),
        rows: [...el.querySelectorAll("a")].map((a) => Number(a.querySelector("span.font-mono")?.textContent ?? "1")),
      })),
    );
    expect(sections.length).toBeGreaterThan(15);
    for (const s of sections) expect(s.rows.reduce((a, b) => a + b, 0), s.id ?? "").toBe(s.count);
    const resources = new Set(["nav-group-icones-logos", "nav-group-son", "nav-group-outils", "nav-group-par-source"]);
    const installable = sections.filter((s) => !resources.has(s.id ?? "")).reduce((n, s) => n + s.count, 0);
    await expect(sidebar.getByRole("button", { name: /^Tout/ })).toContainText(`${installable} éléments`);
  });

  test("the active row is lit by a Fa sign, without a side bar", async ({ page }) => {
    await page.goto("/docs/installation");
    const sidebar = page.locator("#docs-sidebar");
    const active = sidebar.getByRole("link", { name: "Installation" }).and(page.locator('[aria-current="page"]'));
    await expect(active).toBeVisible();
    await expect(active.getByTestId("active-sign")).toBeVisible();
    const before = await active.evaluate((el) => getComputedStyle(el, "::before").content);
    expect(before === "none" || before === "normal").toBe(true);
    await expect(page.locator('[aria-current="page"] [data-testid="active-sign"]')).toHaveCount(1);
  });

  test("⌘K opens the search and finds a registry item", async ({ page }) => {
    await page.goto("/docs");
    const input = page.getByRole("combobox", { name: "Rechercher" });
    // The shortcut listener exists once React has hydrated: retry until then.
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+k");
      await expect(input).toBeFocused({ timeout: 500 });
    }).toPass();
    await input.fill("loader");
    await expect(page.getByRole("option", { name: /Fa Loader/ }).first()).toBeVisible();
    await input.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/fa-loader$/);
  });

  test("⌘K: « button » finds Button", async ({ page }) => {
    expect(getItem("button")).toBeTruthy();
    await page.goto("/docs");
    const input = page.getByRole("combobox", { name: "Rechercher" });
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+k");
      await expect(input).toBeFocused({ timeout: 500 });
    }).toPass();
    await input.fill("button");
    await expect(page.getByRole("option", { name: /^Button/ }).first()).toBeVisible();
  });

  test("⌘K: « orb » shows one Orbe Ifa entry, not its 7 variants", async ({ page }) => {
    await page.goto("/docs");
    const input = page.getByRole("combobox", { name: "Rechercher" });
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+k");
      await expect(input).toBeFocused({ timeout: 500 });
    }).toPass();
    await input.fill("orb");
    const options = page.getByRole("option", { name: /Orbe Ifa/ });
    await expect(options.first()).toBeVisible();
    await expect(options).toHaveCount(1);
    await expect(page.getByRole("option", { name: /Orb (sleeping|listening)/i })).toHaveCount(0);
  });

  test("the sidebar card « Demande à Ifa » opens the Ifa panel", async ({ page }) => {
    await page.goto("/docs");
    const card = page.locator("#docs-sidebar").getByRole("button", { name: "Demande à Ifa" });
    await expect(card).toBeVisible();
    await expect(page.locator("#docs-sidebar").getByText("Bientôt")).toHaveCount(0);
    await expect(async () => {
      await card.click();
      await expect(page.getByRole("dialog", { name: "Demande à Ifa" })).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(page.getByRole("textbox", { name: "Ta demande" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Demande à Ifa" })).toBeHidden();
    await expect(card).toBeFocused();
  });

  test("picking a theme recolours the page", async ({ page }) => {
    await page.goto("/docs");
    const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());
    await page.getByRole("radio", { name: "Latérite" }).click();
    await expect.poll(primary).toBe("#c4521a");
    await page.getByRole("radio", { name: "Kente" }).click();
    await expect.poll(primary).toBe("#238052");
    // The six other themes sit in the "+" menu.
    await page.getByRole("button", { name: "Autres thèmes" }).click();
    await page.getByRole("menuitemradio", { name: "Indigo" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-preset", "indigo");
  });

  test("at 390px the sidebar becomes a drawer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs");
    const sidebar = page.locator("#docs-sidebar");
    await expect(sidebar).toBeHidden();
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await expect(page.getByRole("dialog", { name: "Navigation de la documentation" })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Installation" })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(sidebar).toBeHidden();
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await sidebar.getByRole("link", { name: "Installation" }).click();
    await expect(page).toHaveURL(/\/docs\/installation$/);
    await expect(sidebar).toBeHidden();
  });

  test("the mobile drawer is modal: focus stays inside, the page does not scroll", async ({ page }) => {
    // Forty key presses, while the sidebar orb compiles its shaders after the first interaction.
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/installation");
    const menu = page.getByRole("button", { name: "Ouvrir le menu" });
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Navigation de la documentation" });
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect(page.getByRole("button", { name: "Fermer le menu" })).toBeFocused();

    // Tab through more stops than the drawer holds: focus never lands on the page behind.
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press("Tab");
      const outside = await page.evaluate(() => {
        const el = document.activeElement;
        return !!el && el !== document.body && !document.getElementById("docs-sidebar")!.contains(el);
      });
      expect(outside, `focus left the drawer after ${i + 1} Tab`).toBe(false);
    }

    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await page.mouse.move(300, 600);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test("guide pages render their content", async ({ page }) => {
    for (const [path, title] of [
      ["/docs", "Introduction"],
      ["/docs/installation", "Installation"],
      ["/docs/ligne-de-commande", "Ligne de commande"],
      ["/docs/mcp", "MCP et agents IA"],
      ["/docs/themes", "Thèmes et palettes"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    }
  });
});
