import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const index = JSON.parse(readFileSync(path.join(__dirname, "../public/icons/data/index.json"), "utf8")) as {
  total: number;
  categories: { id: string; count: number }[];
};
const nf = new Intl.NumberFormat("fr-FR");

/** Opens the icon page and waits for the first drawings. */
async function open(page: Page, query = "") {
  await page.goto(`/icons${query}`);
  await page.getByTestId("icon-grid").locator("[data-icon] svg").first().waitFor();
}

const tile = (page: Page, id: string) => page.locator(`[data-icon="${id}"]`);
const tileSvg = (page: Page, id: string) => tile(page, id).locator("svg");
const dock = (page: Page) => page.getByTestId("style-dock");

test.describe("icon library", () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  });

  test("shows the real counts in the sidebar and the categories", async ({ page }) => {
    await open(page);
    await expect(page.locator("#docs-sidebar").getByRole("link", { name: /^Icônes\s*\d/ })).toContainText(String(index.total));
    await expect(page.getByTestId("icon-count")).toHaveText(`${nf.format(index.total)} icônes`);
    const first = index.categories[0];
    await expect(page.getByTestId(`icon-category-${first.id}-count`)).toHaveText(nf.format(first.count));
  });

  test("searches in French and English, with or without accents", async ({ page }) => {
    await open(page);
    const search = page.getByRole("searchbox", { name: "Rechercher une icône" });

    await search.fill("maison");
    await expect(tile(page, "lucide-house")).toBeVisible();
    await expect(page).toHaveURL(/q=maison/);

    await search.fill("fleche droite");
    await expect(tile(page, "lucide-arrow-right")).toBeVisible();
    const withoutAccent = await page.getByTestId("icon-count").textContent();
    await search.fill("flèche droite");
    await expect(tile(page, "lucide-arrow-right")).toBeVisible();
    await expect(page.getByTestId("icon-count")).toHaveText(withoutAccent!.replace("fleche", "flèche"));

    await search.fill("calendar");
    await expect(tile(page, "lucide-calendar")).toBeVisible();

    await search.fill("zzzqqq");
    await expect(page.getByText(/Aucune icône pour « zzzqqq »/)).toBeVisible();
  });

  test("the style dock changes the rendered SVG of every icon", async ({ page }) => {
    await open(page, "?q=calendar");
    const svg = tileSvg(page, "lucide-calendar");
    await expect(svg).toHaveAttribute("stroke-width", "2");
    await expect(svg).toHaveAttribute("stroke-linecap", "round");

    const style = dock(page).getByRole("group", { name: "Style", exact: true });
    await style.getByRole("button", { name: "Plein" }).click();
    await expect(svg.locator("mask")).toHaveCount(2);

    await style.getByRole("button", { name: "Duo" }).click();
    await expect(svg.locator('g[opacity="0.32"]')).toHaveCount(1);

    await style.getByRole("button", { name: "Contour" }).click();
    await dock(page).getByRole("group", { name: "Coins" }).getByRole("button", { name: "Vifs" }).click();
    await expect(svg).toHaveAttribute("stroke-linecap", "square");

    await dock(page).getByRole("group", { name: "Ligne" }).getByRole("button", { name: "Tirets" }).click();
    await expect(svg).toHaveAttribute("stroke-dasharray", "4 3.5");

    await dock(page).getByRole("slider", { name: "Graisse du trait" }).focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(svg).toHaveAttribute("stroke-width", "1.5");

    await dock(page).getByRole("group", { name: "Taille en pixels" }).getByRole("button", { name: "48" }).click();
    await expect(svg).toHaveAttribute("width", "48");

    await dock(page).getByRole("radiogroup", { name: "Couleur du trait" }).getByRole("radio", { name: "Primaire du thème" }).click();
    await expect(svg).toHaveAttribute("style", /--primary/);

    await dock(page).getByRole("switch", { name: /Dégradé/ }).click();
    await expect(svg.locator("linearGradient")).toHaveCount(1);
    // Another icon follows the same style.
    await expect(tileSvg(page, "tabler-calendar")).toHaveAttribute("stroke-dasharray", "3 2.63");
    await expect(tileSvg(page, "tabler-calendar")).toHaveAttribute("stroke-width", "1.5");

    // The style is kept for the next visit, and resets.
    await page.reload();
    await expect(tileSvg(page, "lucide-calendar")).toHaveAttribute("width", "48");
    await dock(page).getByRole("button", { name: "Réinitialiser" }).click();
    await expect(tileSvg(page, "lucide-calendar")).toHaveAttribute("width", "24");
  });

  test("weight and corners visibly change the stroked sets", async ({ page }) => {
    await open(page, "?q=calendar");
    const ids = ["lucide-calendar", "tabler-calendar", "keyline-calendar", "iconoir-calendar", "heroicons-calendar"];
    const drawing = (id: string) => tileSvg(page, id).evaluate((svg) => [...svg.querySelectorAll("path")].map((p) => p.getAttribute("d")).join(" "));
    const lucide = tileSvg(page, "lucide-calendar");
    await expect(lucide).toHaveAttribute("stroke-width", "2");
    await expect(lucide).toHaveAttribute("stroke-linejoin", "round");

    const slider = dock(page).getByRole("slider", { name: "Graisse du trait" });
    await slider.focus();
    await page.keyboard.press("End");
    await expect(lucide).toHaveAttribute("stroke-width", "2.5");
    await page.keyboard.press("Home");
    await expect(lucide).toHaveAttribute("stroke-width", "1");
    // The rendered stroke really is thinner.
    expect(await lucide.locator("path").first().evaluate((p) => getComputedStyle(p).strokeWidth)).toBe("1px");

    const round = await Promise.all(ids.map(drawing));
    await dock(page).getByRole("group", { name: "Coins" }).getByRole("button", { name: "Vifs" }).click();
    await expect(lucide).toHaveAttribute("stroke-linejoin", "miter");
    await expect(lucide).toHaveAttribute("stroke-linecap", "square");
    // The rounded corners of each set's calendar become square corners.
    for (const [i, id] of ids.entries()) {
      await expect.poll(() => drawing(id), { message: id }).not.toBe(round[i]);
    }
  });

  test("a set drawn with filled shapes disables corners and line, with the reason", async ({ page }) => {
    await open(page, "?q=calendar&jeu=phosphor");
    const corners = dock(page).getByRole("group", { name: "Coins" });
    await expect(corners.getByRole("button", { name: "Vifs" })).toBeDisabled();
    await expect(dock(page).getByRole("group", { name: "Ligne" }).getByRole("button", { name: "Tirets" })).toBeDisabled();
    await expect(dock(page).getByTestId("dock-note").filter({ hasText: "formes pleines" })).toHaveCount(2);
    await expect(dock(page)).toContainText("Trois graisses du jeu");
    await page.getByRole("button", { name: "Tous les jeux" }).click();
    await expect(corners.getByRole("button", { name: "Vifs" })).toBeEnabled();
    await expect(dock(page).getByTestId("dock-note")).toHaveCount(0);
  });

  test("duo: the stroke and fill colours reach the grid, the panel and the copies", async ({ page }) => {
    await open(page, "?q=calendar");
    const svg = tileSvg(page, "lucide-calendar");
    await dock(page).getByRole("group", { name: "Style", exact: true }).getByRole("button", { name: "Duo" }).click();
    const fill = svg.locator('g[opacity="0.32"]');
    await expect(fill).toHaveAttribute("style", /--brand-2/);

    await dock(page).getByRole("radiogroup", { name: "Couleur du trait" }).getByRole("radio", { name: "Troisième couleur du thème" }).click();
    await dock(page).getByRole("radiogroup", { name: "Couleur du fond duo" }).getByRole("radio", { name: /primaire/ }).click();
    await expect(svg).toHaveAttribute("style", /--brand-3/);
    await expect(fill).toHaveAttribute("style", /--primary/);
    // A custom fill colour.
    await dock(page).getByLabel("Couleur du fond duo : couleur personnalisée").fill("#12ab34");
    await expect(fill).toHaveAttribute("style", /rgb\(18, 171, 52\)/);

    await tile(page, "lucide-calendar").click();
    const panel = page.getByTestId("icon-panel");
    await expect(panel.getByTestId("icon-preview").locator('svg g[opacity="0.32"]')).toHaveAttribute("style", /rgb\(18, 171, 52\)/);
    await panel.getByTestId("copy-svg").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('style="color:#12ab34"');
    expect(copied).toContain("var(--brand-3,");
    await panel.getByTestId("copy-react").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('style={{ color: "#12ab34" }}');
    await expect(panel.locator("pre")).toContainText('secondaryColor="#12ab34"');
    await expect(panel.locator("pre")).toContainText('color="brand-3"');

    // Choosing a fill colour while in outline switches to the duo style, where it shows.
    await dock(page).getByRole("group", { name: "Style", exact: true }).getByRole("button", { name: "Contour" }).click();
    await dock(page).getByRole("radiogroup", { name: "Couleur du fond duo" }).getByRole("radio", { name: /deuxième/ }).click();
    await expect(dock(page).getByRole("group", { name: "Style", exact: true }).getByRole("button", { name: "Duo" })).toHaveAttribute("aria-pressed", "true");
  });

  test("the side panel copies SVG, React and the install command", async ({ page }) => {
    await open(page, "?q=arrow right");
    await tile(page, "lucide-arrow-right").click();
    const panel = page.getByTestId("icon-panel");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Lucide");
    await expect(panel).toContainText("ISC");
    await expect(page).toHaveURL(/icone=lucide-arrow-right/);
    await expect(panel.getByTestId("install-command")).toHaveText(
      "pnpm dlx shadcn@latest add @dahomey/icon-lucide-arrow-right",
    );
    await panel.getByRole("group", { name: "Forme de la commande" }).getByRole("button", { name: "URL" }).click();
    await expect(panel.getByTestId("install-command")).toHaveText(
      /^pnpm dlx shadcn@latest add https:\/\/\S+\/r\/icon-lucide-arrow-right\.json$/,
    );

    await panel.getByTestId("copy-svg").click();
    await expect(panel.getByTestId("copy-svg")).toContainText("Copié");
    const svg = await page.evaluate(() => navigator.clipboard.readText());
    expect(svg).toContain("Lucide (ISC)");
    expect(svg).toMatch(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="24" height="24" viewBox="0 0 24 24"/);
    expect(svg).toContain('d="M5 12H19"');

    await dock(page).getByRole("group", { name: "Style", exact: true }).getByRole("button", { name: "Duo" }).click();
    await panel.getByTestId("copy-react").click();
    const react = await page.evaluate(() => navigator.clipboard.readText());
    expect(react).toContain("export function ArrowRightIcon(props: SVGProps<SVGSVGElement>)");
    expect(react).toContain("{...props}");
    expect(react).toContain("strokeWidth=");
    expect(react).toContain('style={{ color: "var(--brand-2,');

    await panel.getByRole("button", { name: "Fermer le panneau" }).click();
    await expect(panel).toHaveCount(0);
  });

  test("serves a registry item for any icon", async ({ request }) => {
    const response = await request.get("/r/icon-lucide-arrow-right.json");
    expect(response.ok()).toBe(true);
    const item = await response.json();
    expect(item.name).toBe("icon-lucide-arrow-right");
    expect(item.files[0].target).toBe("@components/dahomey/icons/lucide-arrow-right.tsx");
    expect(item.files[0].content).toContain('createIcon("lucide-arrow-right"');
    expect(item.files[0].content).toContain("ISC");
    expect(item.registryDependencies[0]).toMatch(/\/r\/icon\.json$/);
    expect((await request.get("/r/icon-lucide-nope-nope.json")).status()).toBe(404);
  });

  test("the ⌘K search finds icons", async ({ page }) => {
    await open(page);
    await page.keyboard.press("ControlOrMeta+k");
    await page.getByRole("combobox", { name: "Rechercher" }).fill("maison");
    await expect(page.getByRole("option", { name: /Home.*Icônes/ }).first()).toBeVisible();
  });
});
