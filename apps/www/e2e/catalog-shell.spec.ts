import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** Every catalogue page: its sidebar entry, its collection panel, and one filter to pick in it. */
const CATALOGUES = [
  { path: "/signes-du-fa", entry: /^Signes du Fa/, panel: "Signes principaux", pick: "fa-filter-Guda", picked: "Guda" },
  { path: "/bots", entry: /^Bots/, panel: "Bots", pick: null, picked: null },
  { path: "/isometriques?theme=afrique", entry: /^Iso · Afrique/, crumb: "Isométriques", panel: "Catégories", pick: "iso-cat-afrique", picked: "Afrique" },
  { path: "/icons", entry: /^Icônes/, panel: "Catégories", pick: "icon-category-all", picked: "Toutes" },
  { path: "/diagrammes", entry: /^Diagrammes/, panel: "Familles", pick: "dg-family-ia", picked: "IA et agents" },
  { path: "/diagrammes/tool-calling", entry: /^Diagrammes/, panel: "Familles", pick: null, picked: null },
  { path: "/3d", entry: /^Objets 3D/, panel: "Familles", pick: "m3d-family-afrique", picked: "Afrique" },
  // Live demos play their entrances on load: axe waits until they have settled.
  { path: "/animations", entry: /^Animations et transitions/, panel: "Familles", pick: "mo-family-texte", picked: "Texte", settle: 6500 },
  { path: "/agenda", entry: /^Agenda/, panel: "Agenda", pick: null, picked: null },
  { path: "/agenda/calendar-week", entry: /^Agenda/, panel: "Agenda", pick: null, picked: null },
  { path: "/signature", entry: /^Signature et émargement/, panel: "Signature", pick: null, picked: null },
  { path: "/signature/signature-pad", entry: /^Signature et émargement/, panel: "Signature", pick: null, picked: null },
  // The loader demo plays its opening on load: axe waits until it has finished.
  { path: "/blocs", entry: /^Blocs Dahomey/, panel: "Familles", pick: "blocks-family-menus", picked: "Menus", settle: 6500 },
  { path: "/cartes", entry: /^Monde, continents et pays/, panel: "Cartes", pick: null, picked: null },
  { path: "/donnees", entry: /^Données et clavier/, panel: "Données", pick: null, picked: null },
  { path: "/donnees/data-table", entry: /^Données et clavier/, panel: "Données", pick: null, picked: null },
  { path: "/graphiques", entry: /^Graphiques/, panel: "Graphiques", pick: null, picked: null },
  { path: "/graphiques/chart-area", entry: /^Graphiques/, panel: "Graphiques", pick: null, picked: null },
  { path: "/ia", entry: /^Assistant IA/, panel: "Assistant IA", pick: null, picked: null },
  { path: "/ia/chat-thread", entry: /^Assistant IA/, panel: "Assistant IA", pick: null, picked: null },
  { path: "/coque", entry: /^Coque et réglages/, panel: "Coque et réglages", pick: null, picked: null },
  { path: "/coque/team-members", entry: /^Coque et réglages/, panel: "Coque et réglages", pick: null, picked: null },
  { path: "/icones-animees", entry: /^Icônes animées/, panel: "Icônes animées", pick: null, picked: null },
  { path: "/icones-animees/animated-icon-bell", entry: /^Icônes animées/, panel: "Icônes animées", pick: null, picked: null },
  { path: "/gestion", entry: /^Kanban et finance/, panel: "Kanban et finance", pick: null, picked: null },
  { path: "/gestion/kanban", entry: /^Kanban et finance/, panel: "Kanban et finance", pick: null, picked: null },
  { path: "/editeur", entry: /^Éditeur et diapositives/, panel: "Éditeur et diapositives", pick: null, picked: null },
  { path: "/editeur/rich-editor", entry: /^Éditeur et diapositives/, panel: "Éditeur et diapositives", pick: null, picked: null },
  { path: "/conformite-formation", entry: /^Conformité et formation/, panel: "Conformité et formation", pick: null, picked: null },
  { path: "/conformite-formation/quiz", entry: /^Conformité et formation/, panel: "Conformité et formation", pick: null, picked: null },
  { path: "/vitrine", entry: /^Vitrine et navigation/, panel: "Vitrine et navigation", pick: null, picked: null },
  { path: "/vitrine/mega-menu", entry: /^Vitrine et navigation/, panel: "Vitrine et navigation", pick: null, picked: null },
  { path: "/vitrine/file-manager", entry: /^Vitrine et navigation/, panel: "Vitrine et navigation", pick: null, picked: null },
  { path: "/vitrine/gantt", entry: /^Vitrine et navigation/, crumb: "Diagramme de Gantt", panel: "Vitrine et navigation", pick: null, picked: null },
  { path: "/vitrine/einvoice-viewer", entry: /^Vitrine et navigation/, crumb: "Lecteur de facture électronique", panel: "Vitrine et navigation", pick: null, picked: null },
  { path: "/sons?categorie=jingles", entry: /^Jingles/, crumb: "Sons", panel: "Catégories", pick: "sound-cat-voice", picked: "Voix" },
  { path: "/mascottes", entry: /^Mascottes/, panel: "Mascottes", pick: null, picked: null },
  { path: "/sections", entry: /^Sections marketing/, panel: "Sections marketing", pick: null, picked: null },
  { path: "/sections/faq-chat", entry: /^Sections marketing/, panel: "Sections marketing", pick: null, picked: null },
] as const;

const sidebar = (page: Page) => page.locator("#docs-sidebar");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** Waits until React owns the page, so clicks are handled. */
async function hydrated(page: Page) {
  const button = page.getByTestId("collection-bar").locator("button");
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps")))).toBe(true);
}

test.describe("catalogue shell", () => {
  for (const c of CATALOGUES) {
    test(`${c.path} at 1440: main sidebar with its active entry, and the collection panel beside the content`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(c.path);
      await expect(sidebar(page)).toBeVisible();
      const active = sidebar(page).locator('[aria-current="page"]');
      await expect(active).toHaveCount(1);
      await expect(active).toHaveText(c.entry);
      await expect(active).toHaveAttribute("href", c.path.replace(/^(\/diagrammes|\/agenda|\/signature|\/graphiques|\/ia|\/donnees|\/coque|\/sections|\/icones-animees|\/gestion|\/vitrine|\/conformite-formation|\/editeur)\/.+$/, "$1"));
      // The whole navigation is still there: guides, components, the Ifa card, the themes.
      await expect(sidebar(page).getByRole("link", { name: "Installation" })).toBeVisible();
      await expect(sidebar(page).getByRole("button", { name: "Demande à Ifa" })).toBeVisible();
      await expect(sidebar(page).getByRole("radio", { name: "Latérite" })).toBeVisible();

      const panel = page.getByRole("complementary", { name: c.panel, exact: true });
      await expect(panel).toBeVisible();
      await expect(page.getByTestId("collection-bar")).toBeHidden();
      // Side by side: sidebar, then panel, then the content.
      const side = (await sidebar(page).boundingBox())!;
      const box = (await panel.boundingBox())!;
      const main = (await page.getByRole("main").boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(side.x + side.width);
      expect(main.x).toBeGreaterThanOrEqual(box.x + box.width);
      if (c.path !== "/diagrammes/tool-calling" && c.path !== "/agenda/calendar-week" && c.path !== "/signature/signature-pad" && c.path !== "/graphiques/chart-area" && c.path !== "/ia/chat-thread" && c.path !== "/donnees/data-table" && c.path !== "/coque/team-members" && c.path !== "/icones-animees/animated-icon-bell" && c.path !== "/gestion/kanban" && c.path !== "/vitrine/mega-menu" && c.path !== "/vitrine/file-manager" && c.path !== "/conformite-formation/quiz" && c.path !== "/editeur/rich-editor" && c.path !== "/sections/faq-chat") {
        await expect(page.getByRole("navigation", { name: "Fil d'Ariane" }).locator('[aria-current="page"]')).toHaveText("crumb" in c ? c.crumb : c.entry);
      }
    });
  }

  for (const width of [1440, 1920]) {
    for (const c of CATALOGUES) {
      test(`${c.path} at ${width}: the content is centred between the collection panel and the window edge`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(c.path);
        const panel = (await page.getByTestId("collection-panel").boundingBox())!;
        // The content as drawn: the union of the boxes of the main column's children.
        const content = await page.getByRole("main").evaluate((main) => {
          const boxes = [...main.querySelectorAll(":scope > div > *")]
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0);
          return { left: Math.min(...boxes.map((r) => r.left)), right: Math.max(...boxes.map((r) => r.right)) };
        });
        const left = content.left - (panel.x + panel.width);
        const right = width - content.right;
        expect(left).toBeGreaterThan(0);
        expect(Math.abs(left - right), `left ${left}, right ${right}`).toBeLessThanOrEqual(24);
      });
    }
  }

  test("a diagram's page lists the families with real counts, and a family opens the filtered catalogue", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/diagrammes/tool-calling");
    const panel = page.getByRole("complementary", { name: "Familles", exact: true });
    await expect(panel.getByRole("link", { name: "Appel d'outils" })).toHaveAttribute("aria-current", "page");
    const architecture = panel.getByTestId("dg-family-architecture");
    const count = Number(await architecture.locator(".font-mono").textContent());
    expect(count).toBeGreaterThan(0);
    await expect(async () => {
      await architecture.click();
      await expect(page).toHaveURL(/\/diagrammes\?famille=architecture$/, { timeout: 3000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByTestId("dg-card")).toHaveCount(count);
    await expect(page.getByTestId("collection-panel").getByTestId("dg-family-architecture")).toHaveAttribute("aria-pressed", "true");
  });

  test("the collection panel folds into a bar and comes back", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/isometriques");
    await hydrated(page);
    const panel = page.getByRole("complementary", { name: "Catégories", exact: true });
    await page.getByRole("button", { name: "Replier le panneau Catégories" }).click();
    await expect(panel).toHaveCount(0);
    const main = (await page.getByRole("main").boundingBox())!;
    const side = (await sidebar(page).boundingBox())!;
    expect(main.x - (side.x + side.width)).toBeLessThan(60);
    await page.getByTestId("collection-bar").getByRole("button").click();
    await expect(panel).toBeVisible();
  });

  test("at 1024 the panel becomes a bar beside the main sidebar, opening a sheet", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto("/isometriques");
    await hydrated(page);
    await expect(sidebar(page)).toBeVisible();
    await expect(page.getByTestId("collection-panel")).toHaveCount(0);
    await page.getByTestId("collection-bar").getByRole("button").click();
    const sheet = page.getByRole("dialog", { name: "Catégories" });
    await expect(sheet).toBeVisible();
    await sheet.getByTestId("iso-cat-afrique").click();
    await expect(sheet).toBeHidden();
    await expect(page.getByTestId("collection-bar")).toContainText("Afrique");
  });

  for (const c of CATALOGUES) {
    test(`${c.path} at 390: the main drawer and the filter sheet work`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(c.path);
      await hydrated(page);
      await expect(sidebar(page)).toBeHidden();

      // The main navigation: the existing drawer, with this page lit.
      await page.getByRole("button", { name: "Ouvrir le menu" }).click();
      const drawer = page.getByRole("dialog", { name: "Navigation de la documentation" });
      await expect(drawer).toBeVisible();
      await expect(drawer.locator('[aria-current="page"]')).toHaveText(c.entry);
      await page.keyboard.press("Escape");
      await expect(sidebar(page)).toBeHidden();

      // The collection: a sheet from the bar, closed by a pick or by Escape.
      const bar = page.getByTestId("collection-bar").getByRole("button");
      await expect(bar).toBeVisible();
      await bar.click();
      const sheet = page.getByRole("dialog", { name: c.panel });
      await expect(sheet).toBeVisible();
      await expect(sheet).toBeInViewport();
      if (c.pick) {
        await sheet.getByTestId(c.pick).click();
        await expect(sheet).toBeHidden();
        await expect(bar).toContainText(c.picked!);
      } else {
        await page.keyboard.press("Escape");
        await expect(sheet).toBeHidden();
      }
      await expect(bar).toBeFocused();
    });
  }

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violations on the catalogue pages, ${colorScheme}, ${width}px`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        for (const c of CATALOGUES.filter((c) => c.path !== "/signes-du-fa")) {
          await page.goto(c.path);
          await hydrated(page);
          if ("settle" in c) await page.waitForTimeout(c.settle);
          expect(await axeViolations(page), c.path).toEqual([]);
          if (width === 390) {
            await page.getByTestId("collection-bar").getByRole("button").click();
            await expect(page.getByRole("dialog", { name: c.panel })).toBeVisible();
            expect(await axeViolations(page), `${c.path} sheet`).toEqual([]);
          }
        }
      });
    }
  }
});
