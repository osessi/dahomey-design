import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { BOT_COMBINATIONS, CURATED_BOTS } from "../lib/bots/curated";
import { BOT3D_KINDS } from "../registry/dahomey/ui/bot-3d/motion";
import { formatCount } from "../lib/bots/labels";

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** Counts the WebGL contexts asked for by canvases outside the page (the bots' shared renderer; the sidebar's Ifa orb has its own, in the page). */
const countContexts = () => {
  const w = window as unknown as { __webgl: number };
  w.__webgl = 0;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    if ((type === "webgl2" || type === "webgl") && !this.isConnected) w.__webgl++;
    return (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
  } as typeof get;
};

/** Waits until React owns the page, so clicks are handled. */
async function hydrated(page: Page) {
  const button = page.getByTestId("bot-generate");
  await expect.poll(() => button.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps")))).toBe(true);
}

const preview = (page: Page) => page.getByTestId("bot-preview");

/** A small fingerprint of what a bot's canvas shows: opaque pixels and a checksum. */
const pixels = (bot: Locator) =>
  bot.locator("canvas").evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let opaque = 0;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! > 0) opaque++;
      sum = (sum + data[i]! * 3 + data[i + 1]! * 5 + data[i + 2]! * 7 + data[i + 3]!) % 1_000_000_007;
    }
    return { opaque, sum };
  });

test.describe("bots page", () => {
  test("shows the 3D editor, the real number of combinations and every curated bot", async ({ page }) => {
    await page.goto("/bots");
    await expect(page.getByRole("heading", { level: 1, name: "Bots" })).toBeVisible();
    await expect(page.getByTestId("bot-combinations")).toHaveText(formatCount(BOT_COMBINATIONS));
    await expect(page.getByTestId("bot-card")).toHaveCount(CURATED_BOTS.length);
    const last = CURATED_BOTS[CURATED_BOTS.length - 1]!;
    await expect(preview(page)).toHaveAttribute("aria-label", last.seed);
    await expect(preview(page)).toHaveAttribute("data-bot-kind", last.design.kind);
    // Every body is in the selection, three each.
    for (const kind of BOT3D_KINDS) await expect(page.locator(`[data-testid="bot-card"][data-kind="${kind}"]`)).toHaveCount(3);
    // The body picker shows every body.
    await expect(page.getByTestId("bot-kinds").getByRole("button")).toHaveCount(BOT3D_KINDS.length);
  });

  test("the bots are drawn in 3D, all on one WebGL context, and they move", async ({ page }) => {
    await page.addInitScript(countContexts);
    await page.goto("/bots");
    await hydrated(page);
    await expect.poll(async () => (await pixels(preview(page))).opaque, { timeout: 20_000 }).toBeGreaterThan(2000);
    const first = page.getByTestId("bot-card").first();
    await first.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await pixels(first)).opaque, { timeout: 20_000 }).toBeGreaterThan(300);
    expect(await page.evaluate(() => (window as unknown as { __webgl: number }).__webgl)).toBe(1);

    await page.evaluate(() => window.scrollTo(0, 0));
    const a = await pixels(preview(page));
    await expect.poll(async () => (await pixels(preview(page))).sum, { timeout: 10_000 }).not.toBe(a.sum);
  });

  test("the editor's body, eyes, accessory and state are live; « Générer » draws a new bot", async ({ page }) => {
    await page.goto("/bots");
    await hydrated(page);
    await page.getByRole("group", { name: "Corps" }).getByRole("button", { name: "Drone à visière" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-kind", "drone");
    await page.getByTestId("bot-eyes").getByRole("button", { name: "Visière" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-eyes", "visor");
    await page.getByTestId("bot-accessory").getByRole("button", { name: "Antenne" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-accessory", "antenna");
    await page.getByRole("group", { name: "État", exact: true }).getByRole("button", { name: "Parole" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-state", "speaking");
    await expect(page.getByTestId("bot-usage")).toContainText('kind="drone" eyes="visor" accessory="antenna"');
    await expect(page.getByTestId("bot-usage")).toContainText('state="speaking"');

    const seed = page.getByTestId("bot-seed");
    const before = await seed.inputValue();
    await page.getByTestId("bot-generate").click();
    await expect(seed).not.toHaveValue(before);
    await expect(seed).toHaveValue(/^bot-[a-z0-9]{6}$/);

    // Another body offers its own eyes: a blob has beads, and keeps none it does not offer.
    await page.getByRole("group", { name: "Corps" }).getByRole("button", { name: "Blob" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-kind", "blob");
    await expect(page.getByTestId("bot-eyes").getByRole("button")).toHaveText(["Ronds", "Pilules", "Points"]);
    await expect(page.getByTestId("bot-accessory").getByRole("button")).toHaveText(["Aucun", "Antenne"]);
    await page.getByRole("group", { name: "Corps" }).getByRole("button", { name: "Moniteur rétro" }).click();
    await expect(preview(page)).toHaveAttribute("data-bot-kind", "monitor");
    await expect(page.getByTestId("bot-eyes").getByRole("button", { name: "Pixels" })).toBeVisible();

    // The same seed always gives the same bot.
    await seed.fill("support@acme.io");
    const usage = await page.getByTestId("bot-usage").textContent();
    await seed.fill("autre");
    await seed.fill("support@acme.io");
    await expect(page.getByTestId("bot-usage")).toHaveText(usage!);
  });

  test("a curated bot opens in the editor, and the grid follows the state", async ({ page }) => {
    await page.goto("/bots");
    await hydrated(page);
    const bot = CURATED_BOTS.find((b) => b.seed === "Codeur")!;
    await page.getByRole("button", { name: `${bot.seed} ${bot.role}`, exact: false }).click();
    await expect(page.getByTestId("bot-seed")).toHaveValue(bot.seed);
    await expect(preview(page)).toHaveAttribute("data-bot-kind", bot.design.kind);
    await expect(preview(page)).toHaveAttribute("data-bot-eyes", bot.design.eyes);

    await page.getByRole("group", { name: "État de la sélection" }).getByRole("button", { name: "Écoute" }).click();
    await expect(page.locator('[data-testid="bot-card"] [data-bot-state="listening"]')).toHaveCount(CURATED_BOTS.length);
  });

  test("under reduced motion the bot is one still frame", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/bots");
    await hydrated(page);
    await expect.poll(async () => (await pixels(preview(page))).opaque, { timeout: 20_000 }).toBeGreaterThan(2000);
    const box = (await preview(page).boundingBox())!;
    await page.mouse.move(box.x + box.width + 300, box.y);
    const a = await pixels(preview(page));
    await page.waitForTimeout(800);
    expect((await pixels(preview(page))).sum).toBe(a.sum);
  });

  test("copies the React code and install command, and downloads PNGs rendered from the scene", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/bots");
    await hydrated(page);
    await expect(page.getByTestId("bot-install")).toHaveText("pnpm dlx shadcn@latest add @dahomey/bot-3d");
    await expect(page.getByTestId("bot-install-url")).toHaveText(/^pnpm dlx shadcn@latest add https:\/\/.+\/r\/bot-3d\.json$/);

    await page.getByTestId("bot-copy-react").click();
    const code = await page.evaluate(() => navigator.clipboard.readText());
    expect(code).toContain('import { Bot3D } from "@/components/dahomey/bot-3d/bot-3d";');
    expect(code).toContain('label="Gbèto"');

    await page.getByRole("button", { name: "Copier la commande", exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("pnpm dlx shadcn@latest add @dahomey/bot-3d");

    for (const size of [256, 512, 1024]) {
      const download = page.waitForEvent("download");
      await page.getByTestId(`bot-png-${size}`).click();
      const png = await download;
      expect(png.suggestedFilename()).toBe(`gbeto-${size}.png`);
      const file = readFileSync((await png.path())!);
      expect(file.readUInt32BE(16)).toBe(size);
      expect(file.readUInt32BE(20)).toBe(size);
    }
  });

  for (const colorScheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`has no accessibility violations (${colorScheme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/bots");
        await hydrated(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        await page.addScriptTag({ content: axeSource });
        const violations = await page.evaluate(async () => {
          const result = await (window as unknown as { axe: { run: (ctx: Document) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run(document);
          return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        });
        expect(violations).toEqual([]);
      });
    }
  }

  test("the sidebar links to the page with its real count; both bot items have their page", async ({ page }) => {
    await page.goto("/docs");
    const link = page.locator('#docs-sidebar a[href="/bots"]');
    await expect(link).toContainText(String(CURATED_BOTS.length));
    await expect(async () => {
      await link.click();
      await expect(page).toHaveURL(/\/bots$/, { timeout: 3000 });
    }).toPass({ timeout: 20_000 });

    await page.goto("/docs/components/bot-3d");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bot 3D");
    await expect(page.locator("[data-bot-kind]").first()).toBeVisible();
    await page.goto("/docs/components/bot-avatar");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bot 2D (léger)");
    await expect(page.locator("svg.dhb").first()).toBeVisible();
  });

  test("the prototype page is gone", async ({ page }) => {
    expect((await page.goto("/bots/prototype"))?.status()).toBe(404);
  });
});
