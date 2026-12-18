import * as React from "react";
import { cn } from "@/lib/utils";
import { GrainOverlay } from "@/components/dahomey/lumieres/grain-overlay";

const P = "var(--primary)";
const B2 = "var(--brand-2, var(--primary))";
const B3 = "var(--brand-3, var(--primary))";
/** A theme colour at some strength over nothing. */
const tint = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;

type Layer = { background: string; size?: string; mask?: string; blur?: number };

export type BackdropVariant = "aube" | "horizon" | "lagune" | "halo" | "voile" | "grille" | "plis" | "maille" | "nocturne";

/** The section backgrounds. Every colour is a theme variable, so each one follows the theme, light or dark. */
export const BACKDROPS: Record<BackdropVariant, { label: { fr: string; en: string }; layers: Layer[]; dark?: boolean }> = {
  aube: {
    label: { fr: "Aube", en: "Dawn" },
    layers: [{ background: `radial-gradient(120% 70% at 50% -10%, ${tint(P, 38)}, transparent 62%), radial-gradient(60% 50% at 95% 0%, ${tint(B2, 22)}, transparent 70%)` }],
  },
  horizon: {
    label: { fr: "Horizon", en: "Horizon" },
    layers: [{ background: `radial-gradient(140% 60% at 50% 115%, ${tint(P, 45)}, ${tint(B2, 18)} 40%, transparent 72%), linear-gradient(to top, ${tint(P, 8)}, transparent 40%)` }],
  },
  lagune: {
    label: { fr: "Lagune", en: "Lagoon" },
    layers: [
      {
        background: `radial-gradient(70% 60% at 0% 0%, ${tint(B3, 30)}, transparent 70%), radial-gradient(70% 70% at 100% 100%, ${tint(B2, 26)}, transparent 70%), radial-gradient(50% 40% at 70% 20%, ${tint(P, 14)}, transparent 70%)`,
      },
    ],
  },
  halo: {
    label: { fr: "Halo", en: "Halo" },
    layers: [{ background: `radial-gradient(circle at 50% 42%, ${tint(P, 30)} 0%, ${tint(B2, 12)} 28%, transparent 56%)` }],
  },
  voile: {
    label: { fr: "Voile", en: "Veil" },
    layers: [{ background: `linear-gradient(135deg, ${tint(P, 16)}, ${tint(B2, 10)} 45%, transparent 75%), linear-gradient(315deg, ${tint(B3, 12)}, transparent 40%)` }],
  },
  grille: {
    label: { fr: "Grille", en: "Grid" },
    layers: [
      { background: `radial-gradient(90% 60% at 50% 0%, ${tint(P, 26)}, transparent 70%)` },
      {
        background: `radial-gradient(circle at center, color-mix(in oklab, var(--foreground) 18%, transparent) 1px, transparent 1.6px)`,
        size: "22px 22px",
        mask: "radial-gradient(ellipse 70% 60% at 50% 35%, black, transparent 75%)",
      },
    ],
  },
  plis: {
    label: { fr: "Plis", en: "Folds" },
    layers: [
      { background: `radial-gradient(100% 70% at 50% 0%, ${tint(P, 20)}, transparent 70%)` },
      {
        background: `repeating-linear-gradient(100deg, transparent 0%, ${tint(P, 12)} 4%, transparent 9%, ${tint(B2, 9)} 13%, transparent 18%)`,
        mask: "linear-gradient(to bottom, black, transparent 80%)",
        blur: 18,
      },
    ],
  },
  maille: {
    label: { fr: "Maille", en: "Mesh" },
    layers: [
      {
        background: `radial-gradient(at 15% 20%, ${tint(P, 40)} 0px, transparent 50%), radial-gradient(at 85% 15%, ${tint(B2, 35)} 0px, transparent 50%), radial-gradient(at 75% 85%, ${tint(B3, 32)} 0px, transparent 50%), radial-gradient(at 20% 90%, ${tint(P, 22)} 0px, transparent 50%)`,
      },
    ],
  },
  nocturne: {
    label: { fr: "Nocturne", en: "Nocturne" },
    dark: true,
    layers: [
      {
        background: `radial-gradient(80% 60% at 20% 0%, color-mix(in oklab, ${P} 42%, transparent), transparent 70%), radial-gradient(70% 60% at 90% 100%, color-mix(in oklab, ${B2} 34%, transparent), transparent 70%), color-mix(in oklab, ${P} 6%, #0b0c10)`,
      },
    ],
  },
};

export const BACKDROP_VARIANTS = Object.keys(BACKDROPS) as BackdropVariant[];

/** The text colours set on a dark backdrop (nocturne), whatever the page theme. */
const DARK_TEXT = { "--foreground": "#f3f2ee", "--muted-foreground": "#b4b3ad", color: "#f3f2ee" } as React.CSSProperties;

export type GradientBackdropProps = {
  variant?: BackdropVariant;
  /** Film grain over the colours, 0 to 1 (0 = none). */
  grain?: number;
  /** Melts the bottom edge into the page. */
  fade?: boolean;
  className?: string;
};

/**
 * One of nine gradient backgrounds, as a layer that fills its positioned parent. Built from the
 * theme's CSS variables only: it changes with the theme. Decoration (aria-hidden), no script.
 */
export function GradientBackdrop({ variant = "aube", grain = 0, fade = false, className }: GradientBackdropProps) {
  const b = BACKDROPS[variant];
  const fadeMask = fade ? "linear-gradient(to bottom, black 65%, transparent)" : undefined;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)} style={{ maskImage: fadeMask, WebkitMaskImage: fadeMask }}>
      {b.layers.map((l, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            background: l.background,
            backgroundSize: l.size,
            maskImage: l.mask,
            WebkitMaskImage: l.mask,
            filter: l.blur ? `blur(${l.blur}px)` : undefined,
            inset: l.blur ? -l.blur * 2 : undefined,
          }}
        />
      ))}
      {grain > 0 && <GrainOverlay opacity={grain} />}
    </div>
  );
}

export type GradientSectionProps = React.HTMLAttributes<HTMLElement> &
  GradientBackdropProps & {
    as?: "section" | "div" | "header" | "footer" | "aside";
    /** Inner classes (padding, width). */
    innerClassName?: string;
  };

/** A page section on a gradient background: the backdrop, padding, and the content above it. */
export function GradientSection({ variant = "aube", grain = 0, fade = false, as: Tag = "section", className, innerClassName, style, children, ...props }: GradientSectionProps) {
  const dark = BACKDROPS[variant].dark;
  return (
    <Tag className={cn("relative isolate overflow-hidden", className)} style={{ ...(dark ? DARK_TEXT : null), ...style }} data-backdrop={variant} {...props}>
      <GradientBackdrop variant={variant} grain={grain} fade={fade} />
      <div className={cn("relative px-6 py-20 sm:px-10 sm:py-28", innerClassName)}>{children}</div>
    </Tag>
  );
}
