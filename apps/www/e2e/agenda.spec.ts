import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { CAL_ITEMS } from "../lib/calendar/items";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axeViolations(page: Page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    return (await axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

test.use({ timezoneId: "Africa/Porto-Novo", locale: "fr-FR" });

const HOUR = 48;

/** The week grid of the item page, scrolled so 08:00 is at the top. */
async function weekGrid(page: Page) {
  await page.goto("/agenda/calendar-week");
  const preview = page.getByTestId("cal-preview");
  const grid = preview.getByRole("grid");
  await expect(grid).toBeVisible();
  await preview.locator(".overflow-y-auto").first().evaluate((el) => (el.scrollTop = 8 * 48));
  const box = (await grid.boundingBox())!;
  return { preview, grid, box, col: box.width / 7, y: (h: number) => box.y + h * HOUR };
}

test.describe("Agenda", () => {
  test("sidebar: Agenda under « Par source », lit, with the real count", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/agenda");
    const group = page.getByTestId("nav-group-par-source");
    await expect(group.locator('[aria-current="page"]')).toHaveText(new RegExp(`^Agenda\\s*${CAL_ITEMS.length}`));
  });

  test("every item page renders its live demo and its install command", async ({ page }) => {
    for (const item of CAL_ITEMS) {
      await page.goto(`/agenda/${item.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.title);
      await expect(page.getByTestId("cal-install")).toHaveText(`pnpm dlx shadcn@latest add @dahomey/${item.slug}`);
      await expect(page.getByTestId("cal-preview").locator("[aria-busy]")).toHaveCount(0);
    }
  });

  test("drag on empty time creates an event", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const { preview, box, col, y } = await weekGrid(page);
    const before = await preview.getByRole("button", { name: /^Nouvel événement/ }).count();
    await page.mouse.move(box.x + col * 5.5, y(9));
    await page.mouse.down();
    await page.mouse.move(box.x + col * 5.5, y(10), { steps: 6 });
    await page.mouse.move(box.x + col * 5.5, y(10.5), { steps: 6 });
    await page.mouse.up();
    const created = preview.getByRole("button", { name: /^Nouvel événement, sam\. .*, 09:00 – 10:30/ });
    await expect(created).toHaveCount(before + 1);
    await expect(preview.getByRole("status")).toContainText("Nouvel événement");
  });

  test("drag moves an event to another day and time, and its bottom edge resizes it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const { preview, col } = await weekGrid(page);
    const demo = preview.getByRole("button", { name: /^Démo aux partenaires/ });
    await expect(demo).toHaveAccessibleName(/15:00 – 16:00/);
    const e = (await demo.boundingBox())!;
    await page.mouse.move(e.x + e.width / 2, e.y + 10);
    await page.mouse.down();
    await page.mouse.move(e.x + e.width / 2 + col, e.y + 10 - HOUR, { steps: 10 });
    await page.mouse.up();
    const moved = preview.getByRole("button", { name: /^Démo aux partenaires, ven\. .*, 14:00 – 15:00/ });
    await expect(moved).toBeVisible();

    const m = (await moved.boundingBox())!;
    await page.mouse.move(m.x + m.width / 2, m.y + m.height - 3);
    await page.mouse.down();
    await page.mouse.move(m.x + m.width / 2, m.y + m.height - 3 + HOUR / 2, { steps: 8 });
    await page.mouse.up();
    await expect(preview.getByRole("button", { name: /^Démo aux partenaires, ven\. .*, 14:00 – 15:30/ })).toBeVisible();
  });

  test("keyboard: slot grid creates, a focused event moves and resizes", async ({ page }) => {
    const { preview } = await weekGrid(page);
    const cell = preview.getByRole("gridcell").and(preview.locator('[tabindex="0"]'));
    await cell.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("status")).toContainText("Nouvel événement");

    const demo = preview.getByRole("button", { name: /^Démo aux partenaires/ });
    await demo.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator(":focus")).toHaveAccessibleName(/15:15 – 16:15/);
    await page.keyboard.press("Shift+ArrowDown");
    await expect(page.locator(":focus")).toHaveAccessibleName(/15:15 – 16:30/);
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(":focus")).toHaveAccessibleName(/^Démo aux partenaires, mer\./);
  });

  test("the full app: create from a drag through the dialog, switch views, shortcuts", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/agenda/event-calendar");
    const preview = page.getByTestId("cal-preview");
    await preview.locator(".overflow-y-auto").first().evaluate((el) => (el.scrollTop = 8 * 48));
    const grid = preview.getByRole("grid");
    const b = (await grid.boundingBox())!;
    const col = b.width / 7;
    await page.mouse.move(b.x + col * 0.5, b.y + 10 * HOUR);
    await page.mouse.down();
    await page.mouse.move(b.x + col * 0.5, b.y + 11 * HOUR, { steps: 6 });
    await page.mouse.up();
    const dialog = page.getByRole("dialog", { name: "Nouvel événement" });
    await expect(dialog).toBeVisible();
    await page.keyboard.type("Atelier clients");
    await dialog.getByRole("button", { name: "Enregistrer" }).click();
    await expect(preview.getByRole("button", { name: /^Atelier clients, lun\. .*, 10:00 – 11:00/ })).toBeVisible();

    await preview.getByRole("radio", { name: "Mois" }).click();
    await expect(preview.getByRole("grid", { name: /\d{4}$/ })).toBeVisible();
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("d");
    await expect(preview.getByRole("radio", { name: "Jour" })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("a");
    await expect(preview.getByRole("radio", { name: "Planning" })).toHaveAttribute("aria-checked", "true");
  });

  test("month: arrows move between days, Enter opens the day view in the app", async ({ page }) => {
    await page.goto("/agenda/event-calendar");
    const preview = page.getByTestId("cal-preview");
    await preview.getByRole("radio", { name: "Mois" }).click();
    const today = preview.locator('[role="gridcell"][aria-current="date"]');
    await today.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("radio", { name: "Jour" })).toHaveAttribute("aria-checked", "true");
  });

  test("booking: pick a time, fill the form, see the confirmation", async ({ page }) => {
    await page.goto("/agenda/booking");
    const preview = page.getByTestId("cal-preview");
    await preview.getByRole("list", { name: "Créneaux disponibles" }).getByRole("button").first().click();
    await preview.getByLabel("Nom complet").fill("Kossi");
    await preview.getByLabel("E-mail").fill("kossi@exemple.bj");
    await preview.getByRole("button", { name: "Confirmer la réservation" }).click();
    await expect(preview.getByRole("heading", { name: "C'est réservé" })).toBeVisible();
    await expect(preview.getByRole("link", { name: "Ajouter à mon agenda" })).toHaveAttribute("href", /^data:text\/calendar/);
  });

  for (const scheme of ["dark", "light"] as const)
    for (const width of [1280, 390])
      test(`axe: no violations, ${scheme} at ${width}`, async ({ browser }) => {
        const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 }, timezoneId: "Africa/Porto-Novo", locale: "fr-FR" });
        const page = await ctx.newPage();
        for (const path of ["/agenda", "/agenda/calendar-week", "/agenda/booking", "/agenda/date-range-picker"]) {
          await page.goto(path);
          await expect(page.locator("main [aria-busy]")).toHaveCount(0);
          expect(await axeViolations(page), path).toEqual([]);
        }
        await ctx.close();
      });
});
