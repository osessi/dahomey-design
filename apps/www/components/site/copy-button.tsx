"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Icon } from "./item-icons";
import { VerifiedBadge } from "./verified-badge";

/**
 * The site's one copy button: copies `text` (or what it returns) to the clipboard, then the
 * rosette and « Copié » confirm it for a moment, also announced to screen readers.
 */
export function CopyButton({
  text,
  label,
  caption,
  compact = false,
  className,
}: {
  text: string | (() => string);
  /** Accessible name, e.g. « Copier la commande ». */
  label?: string;
  /** Visible word before copying, e.g. « Copier le CSS ». */
  caption?: string;
  /** Hide the visible word on small screens. */
  compact?: boolean;
  className?: string;
}) {
  const t = useTranslations("copy");
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard refused (permissions): the text stays selectable.
    }
  }

  return (
    <>
      <Button
        variant="soft"
        size="sm"
        onClick={copy}
        aria-label={copied ? t("copied") : (label ?? t("copy"))}
        title={typeof text === "string" ? text : undefined}
        className={cn("h-[30px] gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground", copied && "text-foreground", className)}
      >
        {copied ? <VerifiedBadge size={14} /> : <Icon name="copy" className="size-3.5" />}
        <span className={cn(compact && "max-sm:sr-only")}>{copied ? t("copied") : (caption ?? t("copy"))}</span>
      </Button>
      <span className="sr-only" role="status">
        {copied ? t("copiedToClipboard") : ""}
      </span>
    </>
  );
}
