import { describe, expect, it } from "vitest";
import {
  AI_TOOL_IDS,
  AI_TOOLS,
  cursorMcpInstallLink,
  DEFAULT_MAX_URL,
  fitPrompt,
  SHADCN_MCP,
  toolLink,
  TRUNCATION_MARK,
} from "./links";

const prompt = "Ajoute l'orbe Ifa & le bouton ?\nCouleurs : #c4521a, 100 % « latérite »";

describe("toolLink", () => {
  it.each([
    ["claude", "https://claude.ai/new?q="],
    ["chatgpt", "https://chatgpt.com/?q="],
    ["cursor", "https://cursor.com/link/prompt?text="],
    ["v0", "https://v0.app/chat?q="],
    ["lovable", "https://lovable.dev/#prompt="],
    ["bolt", "https://bolt.new/?prompt="],
    ["copilot", "https://github.com/copilot?prompt="],
  ] as const)("opens %s with the prompt typed in", (id, start) => {
    const link = toolLink(AI_TOOLS[id], prompt);
    expect(link).toEqual({ href: start + encodeURIComponent(prompt), prefilled: true, truncated: false });
  });

  it("encodes every reserved character, so the prompt survives the round trip", () => {
    const { href } = toolLink(AI_TOOLS.chatgpt, prompt);
    expect(href.slice(AI_TOOLS.chatgpt.prefill!.length)).toMatch(/^[\w\-.!~*'()%]+$/);
    expect(new URL(href).searchParams.get("q")).toBe(prompt);
    const lovable = toolLink(AI_TOOLS.lovable, prompt).href;
    expect(decodeURIComponent(new URL(lovable).hash.slice("#prompt=".length))).toBe(prompt);
  });

  it("opens Windsurf's site without a prompt: it has no prompt link", () => {
    expect(toolLink(AI_TOOLS.windsurf, prompt)).toEqual({ href: "https://windsurf.com/", prefilled: false, truncated: false });
  });

  it("covers the eight tools", () => {
    expect(AI_TOOL_IDS.map((id) => AI_TOOLS[id].id)).toEqual([...AI_TOOL_IDS]);
  });

  it("shortens a prompt whose link would pass the limit, and says so", () => {
    const long = Array.from({ length: 600 }, (_, i) => `Ligne ${i} : é à ù`).join("\n");
    for (const id of AI_TOOL_IDS) {
      const tool = AI_TOOLS[id];
      const link = toolLink(tool, long);
      expect(link.href.length).toBeLessThanOrEqual(tool.maxUrl ?? DEFAULT_MAX_URL);
      if (!tool.prefill) continue;
      const max = tool.maxUrl ?? DEFAULT_MAX_URL;
      expect(link.truncated).toBe(tool.prefill.length + encodeURIComponent(long).length > max);
    }
    const claude = toolLink(AI_TOOLS.claude, long);
    const sent = new URL(claude.href).searchParams.get("q")!;
    expect(sent.endsWith(TRUNCATION_MARK)).toBe(true);
    // Cut at a line break: the last kept line is whole.
    expect(sent.slice(0, -TRUNCATION_MARK.length).split("\n").at(-1)).toMatch(/^Ligne \d+ : é à ù$/);
  });

  it("respects Cursor's 10,000-character deeplink limit", () => {
    const long = "x".repeat(20_000);
    const link = toolLink(AI_TOOLS.cursor, long);
    expect(link.truncated).toBe(true);
    expect(link.href.length).toBeLessThanOrEqual(10_000);
    expect(link.href.length).toBeGreaterThan(9_900);
  });
});

describe("fitPrompt", () => {
  const under = (max: number) => (text: string) => encodeURIComponent(text).length <= max;

  it("returns a prompt that fits unchanged", () => {
    expect(fitPrompt("court", under(100))).toBe("court");
  });

  it("never splits a surrogate pair or a percent escape", () => {
    const emoji = "🌍".repeat(100);
    const fitted = fitPrompt(emoji, under(200));
    expect(fitted.endsWith(TRUNCATION_MARK)).toBe(true);
    // A lone surrogate would make encodeURIComponent throw.
    expect(() => encodeURIComponent(fitted)).not.toThrow();
    expect(encodeURIComponent(fitted).length).toBeLessThanOrEqual(200);
  });

  it("cuts at a space when the text has no line break", () => {
    const words = "mot ".repeat(200).trim();
    const fitted = fitPrompt(words, under(120));
    expect(fitted.slice(0, -TRUNCATION_MARK.length)).toMatch(/^(mot )*mot$/);
  });

  it("degrades to the bare mark when nothing else fits", () => {
    expect(fitPrompt("abcdef", (t) => t.length <= 3)).toBe("[…]");
    expect(fitPrompt("abcdef", () => false)).toBe("");
  });
});

describe("cursorMcpInstallLink", () => {
  it("carries the name and the base64 of the server's JSON, URL-encoded", () => {
    const href = cursorMcpInstallLink("shadcn", SHADCN_MCP);
    expect(href.startsWith("cursor://anysphere.cursor-deeplink/mcp/install?name=shadcn&config=")).toBe(true);
    const config = new URL(href).searchParams.get("config")!;
    expect(JSON.parse(atob(config))).toEqual({ command: "npx", args: ["shadcn@latest", "mcp"] });
  });
});

describe("toolLink with a malformed string", () => {
  it("replaces a lone surrogate instead of throwing", () => {
    const { href } = toolLink(AI_TOOLS.claude, "a\uD800b");
    expect(new URL(href).searchParams.get("q")).toBe("a�b");
  });
});
