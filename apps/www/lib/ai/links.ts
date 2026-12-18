/*
 * Links that open an AI tool with a prompt already typed in. Each format below
 * was checked against the tool's documentation or the live site (December 2026):
 *
 * - Claude: claude.ai/new?q= (the `q` parameter of Claude's documented
 *   claude://claude.ai/new link, which truncates the prompt near 14,000 characters).
 * - ChatGPT: chatgpt.com/?q=
 * - Cursor: cursor.com/link/prompt?text= (the web form of the documented prompt
 *   deeplink; deeplinks are limited to 10,000 characters).
 * - v0: v0.app/chat?q=
 * - Lovable: lovable.dev/#prompt= (documented « Build with URL »; parameters after `#`).
 * - Bolt: bolt.new/?prompt=
 * - GitHub Copilot: github.com/copilot?prompt= (the form GitHub's own docs use).
 * - Windsurf has no prompt link: the prompt is copied and its site opens.
 */

export const AI_TOOL_IDS = ["claude", "chatgpt", "cursor", "v0", "lovable", "bolt", "windsurf", "copilot"] as const;
export type AiToolId = (typeof AI_TOOL_IDS)[number];

export type AiTool = {
  id: AiToolId;
  name: string;
  /** The tool's site, opened when it has no prompt link. */
  home: string;
  /** The link up to the encoded prompt, e.g. `https://claude.ai/new?q=`; absent when the tool has none. */
  prefill?: string;
  /** Longest full link, in characters, the tool (or a browser on the way) accepts. */
  maxUrl?: number;
};

/**
 * A safe length for a link carried in a query string: proxies and servers commonly
 * refuse request lines past 8 KB.
 */
export const DEFAULT_MAX_URL = 8000;

export const AI_TOOLS: Record<AiToolId, AiTool> = {
  claude: { id: "claude", name: "Claude", home: "https://claude.ai/new", prefill: "https://claude.ai/new?q=" },
  chatgpt: { id: "chatgpt", name: "ChatGPT", home: "https://chatgpt.com/", prefill: "https://chatgpt.com/?q=" },
  cursor: {
    id: "cursor",
    name: "Cursor",
    home: "https://cursor.com/",
    prefill: "https://cursor.com/link/prompt?text=",
    maxUrl: 10_000,
  },
  v0: { id: "v0", name: "v0", home: "https://v0.app/", prefill: "https://v0.app/chat?q=" },
  // After `#`, the prompt never reaches a server: only the browser's limit applies.
  lovable: { id: "lovable", name: "Lovable", home: "https://lovable.dev/", prefill: "https://lovable.dev/#prompt=", maxUrl: 50_000 },
  bolt: { id: "bolt", name: "Bolt", home: "https://bolt.new/", prefill: "https://bolt.new/?prompt=" },
  windsurf: { id: "windsurf", name: "Windsurf", home: "https://windsurf.com/" },
  copilot: { id: "copilot", name: "GitHub Copilot", home: "https://github.com/copilot", prefill: "https://github.com/copilot?prompt=" },
};

/** Marks the end of a shortened prompt. */
export const TRUNCATION_MARK = "\n[…]";

/**
 * The longest start of `prompt` for which `fits` holds, cut at a line break (or
 * else a space) and closed by TRUNCATION_MARK. Cuts between code points, never
 * inside a surrogate pair. Returns `prompt` unchanged when it fits.
 */
export function fitPrompt(prompt: string, fits: (candidate: string) => boolean): string {
  if (fits(prompt)) return prompt;
  const chars = Array.from(prompt);
  const at = (length: number) => chars.slice(0, length).join("").trimEnd() + TRUNCATION_MARK;

  // Binary search for the longest prefix that fits with the mark.
  let low = 0;
  let high = chars.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fits(at(mid))) low = mid;
    else high = mid - 1;
  }
  if (low === 0) return fits(TRUNCATION_MARK.trimStart()) ? TRUNCATION_MARK.trimStart() : "";

  // Prefer a clean cut: the last line break, or else the last space, in the second half.
  // A shorter prefix still fits: the link's length grows with the prefix.
  const head = chars.slice(0, low).join("");
  const newline = head.lastIndexOf("\n");
  const space = head.lastIndexOf(" ");
  const cut = newline >= head.length / 2 ? newline : space >= head.length / 2 ? space : -1;
  return cut > 0 ? head.slice(0, cut).trimEnd() + TRUNCATION_MARK : at(low);
}

export type ToolLink = {
  href: string;
  /** Whether the link carries the prompt; otherwise it opens the tool's site and the prompt is copied. */
  prefilled: boolean;
  /** Whether the prompt was shortened to fit the link. */
  truncated: boolean;
};

/** The link that opens `tool` with `prompt` typed in, shortened if the link would be too long. */
export function toolLink(tool: AiTool, prompt: string): ToolLink {
  if (!tool.prefill) return { href: tool.home, prefilled: false, truncated: false };
  const max = tool.maxUrl ?? DEFAULT_MAX_URL;
  const build = (text: string) => tool.prefill + encodeURIComponent(text);
  // A lone surrogate would make encodeURIComponent throw: replace it with U+FFFD.
  const wellFormed = prompt.toWellFormed();
  const text = fitPrompt(wellFormed, (candidate) => build(candidate).length <= max);
  return { href: build(text), prefilled: true, truncated: text !== wellFormed };
}

/** A local MCP server started by a command, as MCP clients describe it. */
export type McpServerConfig = { command: string; args: string[] };

/** The shadcn MCP server, as ui.shadcn.com/docs/mcp configures it. */
export const SHADCN_MCP: McpServerConfig = { command: "npx", args: ["shadcn@latest", "mcp"] };

/**
 * Cursor's documented MCP install link: `name`, and `config` = base64 of the
 * server's JSON (without its name), URL-encoded.
 */
export function cursorMcpInstallLink(name: string, config: McpServerConfig): string {
  const base64 = btoa(JSON.stringify(config));
  return `cursor://anysphere.cursor-deeplink/mcp/install?name=${encodeURIComponent(name)}&config=${encodeURIComponent(base64)}`;
}
