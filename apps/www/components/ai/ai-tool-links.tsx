"use client";

import * as React from "react";
import { AI_TOOLS, toolLink, type AiToolId } from "@/lib/ai/links";
import { cn } from "@/lib/utils";
import { AiLogo } from "./ai-logos";

/**
 * Links that open AI tools with `prompt` typed in. Where a tool has no prompt
 * link, or the prompt had to be shortened, a click also copies the whole prompt,
 * and a message says so.
 */
export function AiToolLinks({
  prompt,
  tools,
  compact = false,
  label,
  className,
}: {
  prompt: string;
  tools: readonly AiToolId[];
  /** One row of small pills (item pages) instead of a grid of tiles. */
  compact?: boolean;
  /** Accessible name of the list. */
  label: string;
  className?: string;
}) {
  const [notice, setNotice] = React.useState("");
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const links = React.useMemo(
    () => tools.map((id) => ({ tool: AI_TOOLS[id], ...toolLink(AI_TOOLS[id], prompt) })),
    [tools, prompt],
  );

  async function copyFor(name: string, truncated: boolean) {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice(
        truncated
          ? `Prompt raccourci dans le lien : la version complète est copiée, colle-la dans ${name}.`
          : `Prompt copié : colle-le dans ${name}.`,
      );
    } catch {
      setNotice(`Copie impossible : copie le prompt à la main, puis colle-le dans ${name}.`);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 6000);
  }

  return (
    <div className={className}>
      <ul aria-label={label} className={cn(compact ? "flex flex-wrap gap-1.5" : "grid grid-cols-2 gap-1.5 sm:grid-cols-4")}>
        {links.map(({ tool, href, prefilled, truncated }) => (
          <li key={tool.id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              data-tool={tool.id}
              data-prefilled={prefilled ? "" : undefined}
              onClick={() => {
                if (!prefilled || truncated) void copyFor(tool.name, truncated);
              }}
              className={cn(
                "flex items-center gap-2 rounded-lg bg-surface-1 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                compact ? "h-[30px] rounded-sm px-2.5 text-[13px]" : "h-auto min-h-14 px-3 py-2.5",
              )}
            >
              <AiLogo tool={tool.id} className={cn("shrink-0 object-contain", compact ? "size-3.5" : "size-[18px]")} />
              {compact ? (
                <span>{tool.name}</span>
              ) : (
                <span className="grid min-w-0 leading-tight">
                  <b className="truncate text-sm font-medium text-foreground">{tool.name}</b>
                  <span className="truncate text-xs">{prefilled ? "Prompt prérempli" : "Copie le prompt"}</span>
                </span>
              )}
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
      <p role="status" className={cn("text-xs text-muted-foreground", notice ? "mt-2" : "sr-only")}>
        {notice}
      </p>
    </div>
  );
}
