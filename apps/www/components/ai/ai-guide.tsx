"use client";

import { useTranslations } from "next-intl";
import type { ItemMeta } from "@/lib/registry/types";
import { AI_TOOL_IDS, cursorMcpInstallLink, SHADCN_MCP } from "@/lib/ai/links";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { CopyButton } from "@/components/site/copy-button";
import { PromptText } from "@/components/site/install-tabs";
import { buildPrompt, buildRegistryPrompt } from "@/components/site/prompt-builder";
import { AiLogo } from "./ai-logos";
import { AiToolLinks } from "./ai-tool-links";
import "./ai-guide.css";

function usePalette() {
  const { mode, preset, custom } = useTheme();
  return custom ?? PRESETS[preset][mode];
}

/** The guide's prompt, in the active theme's colours, and one link per AI tool. */
export function AiToolGrid() {
  const prompt = buildRegistryPrompt(usePalette());
  return (
    <div className="dh-ai not-prose grid gap-3">
      <AiToolLinks prompt={prompt} tools={AI_TOOL_IDS} label="Ouvrir le prompt dans un outil d'IA" />
      <figure className="overflow-hidden rounded-[14px] bg-surface-1">
        <div className="flex h-11 items-center gap-2 px-4">
          <span className="font-mono text-xs text-[var(--faint)]">Prompt, couleurs du thème actif</span>
          <CopyButton text={prompt} label="Copier le prompt" className="ml-auto h-7" />
        </div>
        <p
          data-testid="ai-guide-prompt"
          className="mx-2 mb-2 rounded-[10px] bg-surface-2 px-5 py-4 font-mono text-[13px] leading-[1.7] whitespace-pre-wrap"
        >
          <PromptText text={prompt} />
        </p>
      </figure>
    </div>
  );
}

/** The header already opens the item in v0. */
const ITEM_TOOLS = ["claude", "chatgpt", "cursor"] as const;

/** « Ouvrir dans … » on an item page, with a prompt that adds this item. */
export function ItemAiRow({ item }: { item: ItemMeta }) {
  const t = useTranslations("item");
  const prompt = buildPrompt(item, usePalette());
  return (
    <div className="mt-3 flex flex-wrap items-start gap-x-3 gap-y-2" data-testid="item-ai-row">
      <span className="flex h-[30px] items-center text-xs text-muted-foreground">{t("openIn")}</span>
      <AiToolLinks prompt={prompt} tools={ITEM_TOOLS} compact label={t("openPromptIn")} />
    </div>
  );
}

/** Cursor's one-click install of the shadcn MCP server. */
export function CursorMcpInstall() {
  return (
    <a
      href={cursorMcpInstallLink("shadcn", SHADCN_MCP)}
      data-testid="cursor-mcp-install"
      className="dh-ai-install not-prose inline-flex h-9 items-center gap-2 rounded-lg bg-surface-1 px-3 text-sm text-foreground no-underline transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <AiLogo tool="cursor" className="size-4" />
      Installer le serveur MCP dans Cursor
    </a>
  );
}
