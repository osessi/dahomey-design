import * as React from "react";
import { cn } from "@/lib/utils";

export type GradientBadgeVariant = "fill" | "soft" | "outline";

const FROM = "var(--primary)";
const TO = "color-mix(in oklab, var(--brand-2, var(--primary)) 70%, var(--primary))";

const VARIANTS: Record<GradientBadgeVariant, { className: string; style: React.CSSProperties }> = {
  fill: { className: "text-primary-foreground", style: { backgroundImage: `linear-gradient(100deg, ${FROM}, ${TO})` } },
  soft: {
    className: "text-foreground",
    style: { backgroundImage: `linear-gradient(100deg, color-mix(in oklab, ${FROM} 15%, transparent), color-mix(in oklab, ${TO} 15%, transparent))` },
  },
  outline: {
    className: "border border-transparent bg-origin-border text-foreground [background-clip:padding-box,border-box]",
    style: { backgroundImage: `linear-gradient(var(--background), var(--background)), linear-gradient(100deg, ${FROM}, ${TO})` },
  },
};

export type GradientBadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: GradientBadgeVariant;
  /** A small dot in the gradient before the label (soft and outline). */
  dot?: boolean;
};

/**
 * A small gradient badge for « New », « Beta », a plan name: a calm fill, a faint tint, or a
 * gradient hairline. Text, so its label is read as it is; no animation.
 */
export function GradientBadge({ variant = "soft", dot = false, className, style, children, ...props }: GradientBadgeProps) {
  const v = VARIANTS[variant];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap forced-colors:border forced-colors:border-[CanvasText]",
        v.className,
        className,
      )}
      style={{ ...v.style, ...style }}
      {...props}
    >
      {dot && variant !== "fill" && <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundImage: `linear-gradient(135deg, ${FROM}, ${TO})` }} />}
      {children}
    </span>
  );
}
