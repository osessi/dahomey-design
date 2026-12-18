"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Icon } from "../item-icons";
import { VerifiedBadge } from "../verified-badge";

const COPIED_MS = 1600;

/**
 * Copies `text`. Falls back to a hidden textarea when the Clipboard API is unavailable; the
 * textarea goes inside the open modal dialog, since the rest of the page is inert.
 */
export async function copyText(text: string, from: Element | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const host = from?.closest("dialog") ?? document.body;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.setAttribute("aria-hidden", "true");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    host.appendChild(area);
    try {
      area.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
      if (from instanceof HTMLElement) from.focus();
    }
  }
}

type CopyState = "idle" | "copied" | "failed";

/** A copy button for an install command: the rosette and « Copié » once copied, said out loud too. */
export function CopyCommand({
  command,
  label,
  children,
  variant = "soft",
  className,
}: {
  command: string;
  /** Accessible name at rest, e.g. « Copier la commande d'installation de Button ». */
  label: string;
  /** Visible text at rest. */
  children: ReactNode;
  variant?: "soft" | "primary";
  className?: string;
}) {
  const [copy, setCopy] = useState<CopyState>("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Button
      type="button"
      variant={variant}
      size="xs"
      title={command}
      aria-label={copy === "copied" ? `Commande copiée : ${command}` : copy === "failed" ? `Copie impossible : ${command}` : label}
      onClick={async (event) => {
        const ok = await copyText(command, event.currentTarget);
        setCopy(ok ? "copied" : "failed");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopy("idle"), COPIED_MS);
      }}
      className={cn("h-7 gap-1.5 px-2.5 text-[12px]", copy === "failed" && "text-destructive", className)}
    >
      {copy === "copied" ? (
        <VerifiedBadge size={14} />
      ) : copy === "failed" ? (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <path d="M12 8v5M12 16.5v.01" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      ) : (
        <Icon name="copy" className="size-3.5" />
      )}
      {copy === "copied" ? "Copié" : copy === "failed" ? "Copie impossible" : children}
    </Button>
  );
}
