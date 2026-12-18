/**
 * Button, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-surface-1 text-foreground border border-border hover:bg-surface-2 hover:border-foreground/30",
  outline: "bg-transparent text-foreground border border-foreground/30 hover:bg-foreground/5",
  ghost: "bg-transparent text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
  inverse: "bg-foreground text-background hover:opacity-90",
  pro: "bg-brand-2 text-primary-foreground",
  /** Outlined destructive action (kept for compatibility). */
  danger: "bg-transparent text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] border border-destructive hover:bg-foreground/5",
  /** Solid destructive action: the final "Delete" in a confirm dialog. */
  destructive: "bg-destructive text-background",
  /** Quiet destructive action: "Remove" in a list row. */
  "destructive-ghost": "bg-transparent text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] hover:bg-destructive/12",
  /** Inline volt link; the underline draws left to right on hover. */
  link: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
  /** Inline muted link that brightens to ink on hover. */
  "link-muted": "text-muted-foreground hover:text-foreground",
  /** Inline destructive link. */
  "link-destructive": "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
} as const;

const sizes = {
  xs: "h-7 px-2.5 text-xs gap-1",
  sm: "h-8 px-3.5 text-[13px] gap-1.5",
  md: "h-10 px-[18px] text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
  xl: "h-14 px-7 text-base gap-2.5",
} as const;

const iconSizes = { xs: "size-7", sm: "size-8", md: "size-10", lg: "size-12", xl: "size-14" } as const;

/** Link variants keep only the type scale: no height, padding or pill. */
const linkSizes = { xs: "text-xs gap-1", sm: "text-[13px] gap-1", md: "text-sm gap-1.5", lg: "text-[15px] gap-1.5", xl: "text-base gap-2" } as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** True for the inline text-link variants (no padding, underline on hover). */
export function isLinkVariant(variant: ButtonVariant) {
  return variant === "link" || variant === "link-muted" || variant === "link-destructive";
}

/** Class string for anything that should look like a Lagune button (links included). Safe to call on the server. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  iconOnly,
  block,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; iconOnly?: boolean; block?: boolean; className?: string }) {
  const link = isLinkVariant(variant);
  return cn(
    "group/btn relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-full font-medium tracking-[-0.1px]",
    "transition-[background-color,box-shadow,color,border-color,opacity] duration-150 disabled:pointer-events-none disabled:opacity-45",
    "data-[loading]:pointer-events-none",
    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring outline-none",
    variants[variant],
    link
      ? cn(
          "h-auto rounded-sm p-0 transition-[background-size,color,opacity] duration-300 ease-[linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)]",
          "[background-image:linear-gradient(currentColor,currentColor)] bg-no-repeat [background-position:0_100%] [background-size:0%_1px] hover:[background-size:100%_1px]",
          linkSizes[size],
        )
      : iconOnly
        ? cn(iconSizes[size], "p-0")
        : sizes[size],
    block && "w-full",
    className,
  );
}
