"use client";

/**
 * Copy Button, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyButtonProps {
  value: string;
  label?: string;
  /** Called after each click; `copied` is false when the browser blocked the clipboard. */
  onCopy?: (value: string, copied: boolean) => void;
  className?: string;
}

/** Copies `value`; the glyph morphs into a check (scale + blur) for 1.6s. */
export function CopyButton({ value, label = "Copy", onCopy, className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const t = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (t.current) clearTimeout(t.current);
  }, []);

  async function copy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      ok = false; /* clipboard blocked — still show feedback */
    }
    setCopied(true);
    onCopy?.(value, ok);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={copy}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "relative inline-grid size-8 shrink-0 place-items-center rounded-[10px] text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? "check" : "copy"}
          initial={{ opacity: 0, scale: 0.4, filter: "blur(4px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.4, filter: "blur(4px)" }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
          className="col-start-1 row-start-1"
        >
          {copied ? <Check className="size-4 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]" strokeWidth={2.25} /> : <Copy className="size-4" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
