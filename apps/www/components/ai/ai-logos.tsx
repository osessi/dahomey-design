import { cn } from "@/lib/utils";

/*
 * Official logos of the AI tools and editors, in their own colours, used only to
 * label « works with » links. The files in public/brands/ are unmodified copies;
 * their sources are listed in THIRD_PARTY.md (SVGL, svgl.app, for most of them;
 * lovable.dev and bolt.new for Lovable and Bolt).
 */

export const BRANDS = {
  claude: { light: "claude.svg" },
  "claude-code": { light: "claude-code.svg" },
  chatgpt: { light: "openai-light.svg", dark: "openai-dark.svg" },
  cursor: { light: "cursor-light.svg", dark: "cursor-dark.svg" },
  v0: { light: "v0-light.svg", dark: "v0-dark.svg" },
  lovable: { light: "lovable.svg" },
  bolt: { light: "bolt.svg" },
  windsurf: { light: "windsurf-light.svg", dark: "windsurf-dark.svg" },
  copilot: { light: "copilot-light.svg", dark: "copilot-dark.svg" },
  vscode: { light: "vscode.svg" },
  codex: { light: "codex-light.svg", dark: "codex-dark.svg" },
} as const satisfies Record<string, { light: string; dark?: string }>;

export type BrandId = keyof typeof BRANDS;

/**
 * The brand's logo, decorative: the link or tab around it carries the name.
 * Logos with a dark variant swap with the site's mode (see ai-guide.css).
 */
export function AiLogo({ tool, className }: { tool: BrandId; className?: string }) {
  const files: { light: string; dark?: string } = BRANDS[tool];
  if (!files.dark) {
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs, no optimisation needed
    return <img src={`/brands/${files.light}`} alt="" aria-hidden="true" data-brand={tool} className={className} />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs, no optimisation needed */}
      <img src={`/brands/${files.light}`} alt="" aria-hidden="true" data-brand={tool} className={cn("dh-logo-light", className)} />
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs, no optimisation needed */}
      <img src={`/brands/${files.dark}`} alt="" aria-hidden="true" data-brand={tool} className={cn("dh-logo-dark", className)} />
    </>
  );
}
