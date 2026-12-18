import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import registry from "../registry.json";

// Ifa copies the full-URL form: it works without declaring @dahomey first.
const FA_LOADER_INSTALL = `pnpm dlx shadcn@latest add ${registry.homepage}/r/fa-loader.json`;
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const trigger = (page: Page) => page.getByRole("button", { name: "Demande à Ifa", exact: true });
const panel = (page: Page) => page.getByRole("dialog", { name: "Demande à Ifa" });
const field = (page: Page) => panel(page).getByRole("textbox", { name: "Ta demande" });
const state = (page: Page) => page.getByTestId("ifa-state");
const results = (page: Page) => panel(page).getByRole("list", { name: "Éléments trouvés" }).getByRole("listitem");

async function ask(page: Page, query: string) {
  await field(page).fill(query);
  await field(page).press("Enter");
  await expect(results(page).first()).toBeVisible();
}

/** Opens the panel and waits for its live orb (three.js loads at the first interaction). */
async function openPanel(page: Page, { live = true } = {}) {
  await trigger(page).click();
  if (!live) return;
  await expect(panel(page).locator("[data-orb-state]:not([data-orb-still])")).toHaveCount(1, { timeout: 10_000 });
  // The live orb has crossfaded in over its still.
  await expect(panel(page).locator('[data-orb-lazy="live"]')).toHaveCount(1, { timeout: 10_000 });
}

test("open, ask, see the results and copy the install command", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/dev/ifa");
  await openPanel(page);
  await expect(panel(page)).toBeVisible();
  await expect(field(page)).toBeFocused();
  await expect(state(page)).toHaveAttribute("data-state", "listening");
  await expect(panel(page).locator("[data-orb-state]")).toHaveAttribute("data-orb-state", "listening");

  // Every state and consulting message the panel shows, recorded in the page: the consulting
  // step lasts under a second, too short for polling on a loaded machine.
  await panel(page).evaluate((dialog) => {
    const seen: string[] = [];
    (window as unknown as { __ifa: string[] }).__ifa = seen;
    const note = () => {
      const label = dialog.querySelector("[data-testid=ifa-state]")?.getAttribute("data-state");
      if (label && seen.at(-1) !== label) seen.push(label);
      if (dialog.querySelector('[role=status][aria-label="Recherche en cours"]') && dialog.textContent?.includes("Ifa consulte la bibliothèque…")) {
        if (!seen.includes("loader")) seen.push("loader");
      }
    };
    new MutationObserver(note).observe(dialog, { subtree: true, childList: true, attributes: true, characterData: true });
  });
  await field(page).fill("chargement");
  await field(page).press("Enter");

  await expect(results(page).first()).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __ifa: string[] }).__ifa.join(" ")))
    .toMatch(/consulting loader speaking/);
  expect(await results(page).count()).toBeLessThanOrEqual(6);
  const first = results(page).first();
  await expect(first.getByRole("heading", { name: "Fa Loader" })).toBeVisible();
  const open = first.getByRole("link", { name: "Ouvrir Fa Loader dans un nouvel onglet" });
  await expect(open).toHaveAttribute("href", "/docs/components/fa-loader");
  await expect(open).toHaveAttribute("target", "_blank");
  await expect(first).toContainText("Affichage");
  await expect(panel(page)).toContainText("dans la bibliothèque pour « chargement »");
  // The live demo of the component, scaled into the card.
  await expect(first.getByTestId("ifa-preview").locator("[inert] [role=status]").first()).toBeAttached();

  await first.getByRole("button", { name: "Copier la commande d'installation de Fa Loader" }).click();
  await expect(first.getByRole("button", { name: /Commande copiée/ })).toContainText("Copié");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(FA_LOADER_INSTALL);

  // Back to listening once the answer is given.
  await expect(state(page)).toHaveAttribute("data-state", "listening", { timeout: 5_000 });
  expect(errors).toEqual([]);
});

test("accents and synonyms: « une orbe qui écoute » finds the listening orb", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "une orbe qui ecoute");
  await expect(results(page).first().getByRole("heading")).toHaveText("Orbe Ifa, à l'écoute");
});

test("says so when nothing matches", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await field(page).fill("xylophone quantique");
  await field(page).press("Enter");
  await expect(panel(page)).toContainText("Rien dans la bibliothèque ne correspond à « xylophone quantique »");
  await expect(panel(page).getByRole("list", { name: "Éléments trouvés" })).toHaveCount(0);
});

test("a suggestion asks right away", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await panel(page).getByRole("button", { name: "« un bouton »" }).click();
  await expect(field(page)).toHaveValue("un bouton");
  await expect(results(page).first().getByRole("heading")).toHaveText("Button");
});

test("a landing page gets a package, copied in one command", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/dev/ifa");
  await openPanel(page);
  await panel(page).getByRole("button", { name: "« une landing page »" }).click();
  const pack = panel(page).getByTestId("ifa-pack");
  await expect(pack).toContainText("Ensemble pour une page d'accueil");
  await expect(results(page)).toHaveCount(6);
  const names = await results(page).evaluateAll((cards) => cards.map((c) => c.getAttribute("data-name")));
  expect(names).toEqual(["button", "badge", "card", "avatar", "accordion", "iso-browser-window"]);

  await pack.getByRole("button", { name: /Tout copier/ }).click();
  await expect(pack.getByRole("button", { name: /Commande copiée/ })).toContainText("Copié");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `pnpm dlx shadcn@latest add ${names.map((n) => `${registry.homepage}/r/${n}.json`).join(" ")}`,
  );
});

test("finds isometric figures, drawn live, and opens them on their page", async ({ page, context }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "serveur");
  const card = results(page).first();
  await expect(card).toHaveAttribute("data-kind", "isometric");
  await expect(card.getByRole("heading")).toHaveText("Baie de serveurs");
  await expect(card).toContainText("Isométrique · Données et infrastructure");
  await expect(card.getByTestId("ifa-preview").locator("svg path").first()).toBeAttached({ timeout: 10_000 });

  const [tab] = await Promise.all([context.waitForEvent("page"), card.getByRole("link", { name: /^Ouvrir/ }).click()]);
  await tab.waitForLoadState();
  expect(new URL(tab.url()).pathname).toBe("/isometriques/server-rack");
  await expect(tab.getByTestId("iso-item")).toBeVisible();
  await expect(tab.getByTestId("iso-item")).toContainText("Baie de serveurs");
});

test("previews mount as they come into view; the orb's three.js only on « Animer »", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "orbe");
  await expect(results(page)).toHaveCount(6);
  const previews = panel(page).getByTestId("ifa-preview");
  await expect(previews.last()).not.toHaveAttribute("data-seen");
  await expect(previews.first()).toHaveAttribute("data-seen", "true");
  // Still orbs: no WebGL canvas in the cards yet (the panel's own orb is the only one).
  await expect(previews.locator("canvas")).toHaveCount(0);
  await expect(previews.first().locator("[data-orb-still]")).toBeVisible();

  await results(page).last().scrollIntoViewIfNeeded();
  await expect(previews.last()).toHaveAttribute("data-seen", "true");

  await results(page).first().getByRole("button", { name: /^Animer l'aperçu/ }).click();
  await expect(previews.first().locator("canvas")).toHaveCount(1, { timeout: 10_000 });
  await expect(previews.nth(1).locator("canvas")).toHaveCount(0);
});

test("keyboard: Tab stays in the panel and reaches the card buttons, never the previews", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "bouton");
  const seen: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    seen.push(
      await page.evaluate(() => {
        const el = document.activeElement!;
        const inPanel = !!el.closest("dialog[open]");
        const inPreview = !!el.closest("[data-testid=ifa-preview] [inert]");
        return `${inPanel ? "in" : "OUT"}${inPreview ? ":PREVIEW" : ""}:${el.getAttribute("aria-label") ?? el.tagName}`;
      }),
    );
  }
  expect(seen.filter((s) => s.startsWith("OUT") || s.includes(":PREVIEW"))).toEqual([]);
  expect(seen.some((s) => s.includes("Ouvrir Button dans un nouvel onglet"))).toBe(true);
  expect(seen.some((s) => s.includes("Copier la commande d'installation de Button"))).toBe(true);
  // Shift+Tab from the request field wraps to the last control, still in the panel.
  await field(page).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("dialog[open]"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
});

for (const mode of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`no axe violations with results, ${mode}, ${width}px`, async ({ page }) => {
      await page.addInitScript((m) => localStorage.setItem("dahomey:mode", m), mode);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/dev/ifa");
      await openPanel(page);
      await ask(page, "une landing page");
      await expect(panel(page).getByTestId("ifa-preview").first()).toHaveAttribute("data-seen", "true");
      // Let the staggered entrance settle so colours are measured at rest.
      await page.waitForTimeout(800);
      await page.addScriptTag({ content: AXE });
      const violations = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (c: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
        const res = await axe.run({ include: [["dialog[open]"]] });
        return res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
      });
      expect(violations).toEqual([]);
      if (width === 390) {
        const overflow = await panel(page).evaluate((d) => d.scrollWidth - d.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        const box = await results(page).first().boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(390);
      }
    });
  }
}

test("Escape and the close button close it and give focus back", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();

  await openPanel(page);
  await panel(page).getByRole("button", { name: "Fermer" }).click();
  await expect(panel(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
});

test("works under reduced motion, with the still orb", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/dev/ifa");
  await openPanel(page, { live: false });
  await expect(panel(page)).toBeVisible();
  expect(await panel(page).locator("canvas").count()).toBe(0);
  await field(page).fill("orbe");
  await field(page).press("Enter");
  await expect(results(page)).toHaveCount(6);
  await expect(panel(page).getByRole("button", { name: /^Animer/ })).toHaveCount(0);
  await field(page).fill("serveur");
  await field(page).press("Enter");
  await expect(results(page).first().getByTestId("ifa-preview").locator("svg path").first()).toBeAttached({ timeout: 10_000 });
  // Colour fades (CSS transitions) are not motion; animations must all be off.
  const running = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running" && !(a instanceof CSSTransition))
      .map((a) => (a as CSSAnimation).animationName ?? "script"),
  );
  expect(running).toEqual([]);
  expect(errors).toEqual([]);
});

test("fits a short screen: it scrolls, the close button and the last result stay reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/dev/ifa");
  await openPanel(page);
  await field(page).fill("orbe");
  await field(page).press("Enter");
  const list = results(page);
  await expect(list).toHaveCount(6);

  const box = await panel(page).boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(600);

  const last = list.last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  await last.getByRole("button", { name: /Copier la commande/ }).click();
  await expect(last.getByRole("button", { name: /Commande copiée|Copie impossible/ })).toBeVisible();

  // The header stays pinned while the panel scrolls.
  const close = panel(page).getByRole("button", { name: "Fermer" });
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(panel(page)).toBeHidden();
});

test("copies inside the modal when the Clipboard API is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    const exec = document.execCommand.bind(document);
    (window as unknown as { __copied: string[] }).__copied = [];
    document.execCommand = (command: string, ...rest: [boolean?, string?]) => {
      const area = document.activeElement;
      if (command === "copy" && area instanceof HTMLTextAreaElement) {
        // A textarea outside the modal dialog is inert: it cannot be selected or copied from.
        if (!area.closest("dialog[open]")) return false;
        (window as unknown as { __copied: string[] }).__copied.push(area.value);
      }
      return exec(command, ...rest);
    };
  });
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "chargement");
  const first = results(page).first();
  await first.getByRole("button", { name: /Copier la commande/ }).click();
  await expect(first.getByRole("button", { name: /Commande copiée/ })).toContainText("Copié");
  expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toEqual([
    FA_LOADER_INSTALL,
  ]);
  await expect(first.getByRole("button", { name: /Commande copiée/ })).toBeFocused();
});

test("says « Copie impossible » when no copy path works", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    document.execCommand = () => {
      throw new Error("unsupported");
    };
  });
  await page.goto("/dev/ifa");
  await openPanel(page);
  await ask(page, "chargement");
  const first = results(page).first();
  await first.getByRole("button", { name: /Copier la commande/ }).click();
  await expect(first.getByRole("button", { name: /Copie impossible/ })).toContainText("Copie impossible");
});

test("caps the request at 200 characters", async ({ page }) => {
  await page.goto("/dev/ifa");
  await openPanel(page);
  await expect(field(page)).toHaveAttribute("maxlength", "200");
});
