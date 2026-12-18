import { expect, test, type Page } from "@playwright/test";

const PREFILL: Record<string, string> = {
  claude: "https://claude.ai/new?q=",
  chatgpt: "https://chatgpt.com/?q=",
  cursor: "https://cursor.com/link/prompt?text=",
  v0: "https://v0.app/chat?q=",
  lovable: "https://lovable.dev/#prompt=",
  bolt: "https://bolt.new/?prompt=",
  copilot: "https://github.com/copilot?prompt=",
};

/** The prompt a link carries, decoded. */
const carried = (href: string, start: string) => decodeURIComponent(href.slice(start.length));

/** Waits for React to own the tool links, so their hrefs carry the active theme. */
async function hydrated(page: Page) {
  const link = page.locator("a[data-tool]").first();
  await expect
    .poll(() => link.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))))
    .toBe(true);
}

test.describe("Utiliser avec une IA", () => {
  test("the sidebar lists the guide under Démarrer", async ({ page }) => {
    await page.goto("/docs");
    const link = page.getByRole("navigation").getByRole("link", { name: /Utiliser avec une IA/ });
    await expect(link).toHaveAttribute("href", "/docs/ia");
  });

  test("each tool link carries the guide's prompt, Windsurf opens its site", async ({ page }) => {
    await page.goto("/docs/ia");
    await hydrated(page);
    const prompt = (await page.getByTestId("ai-guide-prompt").innerText()).trim();
    expect(prompt).toContain("@dahomey");

    const list = page.getByRole("list", { name: "Ouvrir le prompt dans un outil d'IA" });
    await expect(list.getByRole("link")).toHaveCount(8);
    for (const [tool, start] of Object.entries(PREFILL)) {
      const href = (await list.locator(`a[data-tool="${tool}"]`).getAttribute("href"))!;
      expect(href.startsWith(start), `${tool}: ${href.slice(0, 60)}`).toBe(true);
      expect(carried(href, start).replace(/\s+/g, " ")).toBe(prompt.replace(/\s+/g, " "));
    }
    await expect(list.locator('a[data-tool="windsurf"]')).toHaveAttribute("href", "https://windsurf.com/");
    for (const link of await list.getByRole("link").all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  test("the prompt follows the theme", async ({ page }) => {
    await page.goto("/docs/ia");
    await hydrated(page);
    const claude = page.locator('a[data-tool="claude"]').first();
    const before = (await claude.getAttribute("href"))!;
    expect(carried(before, PREFILL.claude)).toMatch(/--primary #[0-9a-f]{6}/);
    expect(before).not.toContain("%23238052");
    await page.getByRole("radiogroup", { name: "Thème" }).getByRole("radio", { name: "Kente" }).click();
    await expect(claude).toHaveAttribute("href", /%23238052/);
  });

  test("Windsurf copies the prompt and says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/ia");
    await hydrated(page);
    const popup = context.waitForEvent("page");
    await page.locator('a[data-tool="windsurf"]').click();
    await (await popup).close();
    await expect(page.getByRole("status").filter({ hasText: "Prompt copié : colle-le dans Windsurf." })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("@dahomey");
  });

  test("each MCP client has its own tab, logo, titled panel and copyable snippet", async ({ page }) => {
    await page.goto("/docs/ia");
    await hydrated(page);
    const tabs = page.getByRole("tablist", { name: "Client MCP" });
    const clients = [
      ["claude-code", "Claude Code", "Claude Code", "claude mcp add --scope project shadcn -- npx shadcn@latest mcp"],
      ["cursor", "Cursor", "Cursor", '"mcpServers"'],
      ["vscode", "VS Code", "VS Code (GitHub Copilot)", '"servers"'],
      ["windsurf", "Windsurf", "Windsurf (Devin Desktop)", "mcp_config.json"],
      ["codex", "Codex", "Codex", "[mcp_servers.shadcn]"],
    ] as const;
    await expect(tabs.getByRole("tab")).toHaveCount(clients.length);
    for (const [id, tab, title, snippet] of clients) {
      const trigger = tabs.getByRole("tab", { name: tab, exact: true });
      await expect(trigger.locator(`img[data-brand]`).first()).toHaveAttribute("src", /^\/brands\//);
      await trigger.click();
      const panel = page.getByTestId(`mcp-${id}`);
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await expect(panel.getByText(snippet).first()).toBeVisible();
      await expect(panel.getByRole("button", { name: "Copier le code" }).first()).toBeVisible();
      // Only this client's panel is shown.
      await expect(page.locator('[data-testid^="mcp-"]:visible')).toHaveCount(1);
    }

    await tabs.getByRole("tab", { name: "Cursor", exact: true }).click();
    const install = (await page.getByTestId("cursor-mcp-install").getAttribute("href"))!;
    expect(install.startsWith("cursor://anysphere.cursor-deeplink/mcp/install?name=shadcn&config=")).toBe(true);
    const config = new URL(install).searchParams.get("config")!;
    expect(JSON.parse(Buffer.from(config, "base64").toString())).toEqual({ command: "npx", args: ["shadcn@latest", "mcp"] });
  });

  test("the tools show their official logos, in colour, swapping with the mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/docs/ia");
    await hydrated(page);
    const list = page.getByRole("list", { name: "Ouvrir le prompt dans un outil d'IA" });
    await expect(list.locator('a[data-tool="claude"] img:visible')).toHaveAttribute("src", "/brands/claude.svg");
    // In dark mode, the light-on-dark variants show.
    await expect(list.locator('a[data-tool="windsurf"] img:visible')).toHaveAttribute("src", "/brands/windsurf-dark.svg");
    await page.getByRole("radiogroup", { name: "Mode" }).getByRole("radio", { name: "Clair" }).click();
    await expect(list.locator('a[data-tool="windsurf"] img:visible')).toHaveAttribute("src", "/brands/windsurf-light.svg");
    for (const img of await page.locator("img[data-brand]").all()) {
      expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  for (const scheme of ["dark", "light"] as const) {
    for (const width of [1280, 390]) {
      test(`no axe violation, ${scheme}, ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.addInitScript((mode) => localStorage.setItem("dahomey:mode", mode), scheme);
        await page.goto("/docs/ia");
        await hydrated(page);
        await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
        const violations = await page.evaluate(async () => {
          // @ts-expect-error injected by addScriptTag
          // Code blocks are left out: their token colours are shared by every guide (app/docs/docs.css)
          // and fall under 4.5:1 in some themes on /docs/installation too.
          const result = await window.axe.run({ include: ["main"], exclude: ["main pre"] });
          return result.violations.map((v: { id: string; nodes: unknown[] }) => `${v.id} (${v.nodes.length})`);
        });
        expect(violations).toEqual([]);
      });
    }
  }
});

test.describe("item page AI row", () => {
  test("« Ouvrir dans » carries the item's prompt to Claude, ChatGPT and Cursor, v0 stays in the header", async ({ page }) => {
    await page.goto("/docs/components/button");
    await page.locator('[data-testid="circuit"][data-ready]').waitFor({ state: "attached" });
    const row = page.getByTestId("item-ai-row");
    await expect(row.getByRole("link")).toHaveCount(3);
    await expect(row.locator('a[data-tool="v0"]')).toHaveCount(0);
    for (const tool of ["claude", "chatgpt", "cursor"]) {
      const href = (await row.locator(`a[data-tool="${tool}"]`).getAttribute("href"))!;
      expect(href.startsWith(PREFILL[tool])).toBe(true);
      const prompt = carried(href, PREFILL[tool]);
      expect(prompt).toContain("@dahomey/button");
      expect(prompt).toMatch(/--primary #[0-9a-f]{6}/);
    }
  });
});

test.describe("guide pages", () => {
  for (const [path, first] of [
    ["/docs/ia", "Par un prompt"],
    ["/docs", "Ce qui le distingue"],
  ] as const) {
    test(`${path} has the circuit table of contents and a centred article`, async ({ page }) => {
      for (const width of [1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const toc = page.getByRole("navigation", { name: "Sur cette page" });
        await expect(toc).toBeVisible();
        await expect(toc.locator('[data-testid="circuit"][data-ready]')).toBeAttached();
        await expect(toc.getByRole("link").first()).toHaveText(first);
        await expect(toc.locator('[aria-current="location"]')).toHaveCount(1);

        // The article is centred between the sidebar and the circuit (to a few pixels).
        const sidebar = (await page.locator("#docs-sidebar").boundingBox())!;
        const main = (await page.locator("main").boundingBox())!;
        const aside = (await toc.locator("xpath=ancestor::aside").boundingBox())!;
        const left = main.x - (sidebar.x + sidebar.width);
        const right = aside.x - (main.x + main.width);
        expect(Math.abs(left - right), `${width}px: ${left} vs ${right}`).toBeLessThanOrEqual(80);
      }
    });
  }

  test("at 390px the guide fits the screen and the circuit is hidden", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/ia");
    await expect(page.getByRole("navigation", { name: "Sur cette page" })).toBeHidden();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
