/**
 * Animated Badge, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-surface-1 text-muted-foreground border-border",
  new: "bg-primary/12 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] border-transparent",
  free: "bg-transparent text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] border-primary",
  pro: "bg-brand-2/12 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] border-transparent",
  updated: "bg-transparent text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] border-brand-2",
  beta: "bg-transparent text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] border-primary",
  count: "bg-surface-1 text-muted-foreground border-border font-mono normal-case tracking-normal px-1.5 text-[11px] font-medium",
  success: "bg-transparent text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] border-brand-3",
  danger: "bg-transparent text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] border-destructive",
} as const;

export type BadgeTone = keyof typeof tones;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Animated dot before the label — announcement bar only. */
  pulse?: boolean;
  icon?: React.ReactNode;
}

/** Small uppercase status label. `pro` adds a lock glyph automatically. */
export function Badge({ tone = "neutral", pulse, icon, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-[10.5px] font-semibold uppercase leading-none tracking-[0.5px]",
        tones[tone],
        className,
      )}
      {...props}
    >
      {pulse && <span aria-hidden className="size-1.5 rounded-full bg-current animate-pulse" />}
      {icon ?? (tone === "pro" ? <Lock aria-hidden className="size-[11px]" strokeWidth={2.25} /> : null)}
      {children}
    </span>
  );
}
