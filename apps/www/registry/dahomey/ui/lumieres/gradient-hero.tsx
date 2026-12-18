"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { BACKDROPS, GradientBackdrop, type BackdropVariant } from "@/components/dahomey/lumieres/gradient-backdrop";
import { GradientText } from "@/components/dahomey/lumieres/gradient-text";
import { GrainOverlay } from "@/components/dahomey/lumieres/grain-overlay";
import { MeshGradient } from "@/components/dahomey/lumieres/mesh-gradient";

export type GradientHeroProps = {
  /** The small line above the title. */
  eyebrow?: React.ReactNode;
  title: string;
  /** A part of the title painted with the gradient (must appear in it). */
  highlight?: string;
  lead?: React.ReactNode;
  /** Buttons or links under the lead. */
  actions?: React.ReactNode;
  /** « mesh » (animated WebGL) or one of the section backgrounds. */
  backdrop?: "mesh" | BackdropVariant;
  /** Mesh colours; the theme's by default. */
  colors?: string[];
  /** Film grain, 0 to 1. */
  grain?: number;
  align?: "center" | "start";
  /** Heading level of the title. */
  level?: 1 | 2;
  className?: string;
  /** Under the actions: a screenshot, logos. */
  children?: React.ReactNode;
};

/**
 * A landing hero on a gradient: an animated mesh (or one of the nine section backgrounds), a
 * veil that keeps the text readable, the title with an optional painted part, the lead and the
 * actions. The background is decoration; the title is a real heading.
 */
export function GradientHero({
  eyebrow,
  title,
  highlight,
  lead,
  actions,
  backdrop = "mesh",
  colors,
  grain = 0.08,
  align = "center",
  level = 1,
  className,
  children,
}: GradientHeroProps) {
  const H = level === 1 ? "h1" : "h2";
  const dark = backdrop !== "mesh" && BACKDROPS[backdrop].dark;
  const at = highlight ? title.indexOf(highlight) : -1;
  const heading =
    at >= 0 && highlight ? (
      <>
        {title.slice(0, at)}
        <GradientText>{highlight}</GradientText>
        {title.slice(at + highlight.length)}
      </>
    ) : (
      title
    );

  return (
    <section
      className={cn("relative isolate overflow-hidden", className)}
      style={dark ? ({ "--foreground": "#f3f2ee", "--muted-foreground": "#b4b3ad", color: "#f3f2ee" } as React.CSSProperties) : undefined}
    >
      {backdrop === "mesh" ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <MeshGradient colors={colors} grain={0} className="absolute inset-0 opacity-70 dark:opacity-60" />
          {/* The veil: the page colour, strongest behind the text and at the bottom edge. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 55% at 50% 45%, color-mix(in oklab, var(--background) 62%, transparent), color-mix(in oklab, var(--background) 30%, transparent) 70%), linear-gradient(to bottom, transparent 55%, var(--background))",
            }}
          />
          {grain > 0 && <GrainOverlay opacity={grain} />}
        </div>
      ) : (
        <GradientBackdrop variant={backdrop} grain={grain} fade={!dark} />
      )}
      <div className={cn("mx-auto flex max-w-[880px] flex-col px-6 pt-24 pb-20 sm:pt-32 sm:pb-28", align === "center" ? "items-center text-center" : "items-start text-left")}>
        {eyebrow && <div className="mb-5 text-sm text-muted-foreground">{eyebrow}</div>}
        <H className="text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">{heading}</H>
        {lead && <p className="mt-5 max-w-[620px] text-[17px] leading-relaxed text-pretty text-muted-foreground sm:text-lg">{lead}</p>}
        {actions && <div className={cn("mt-8 flex flex-wrap gap-3", align === "center" && "justify-center")}>{actions}</div>}
        {children && <div className="mt-12 w-full">{children}</div>}
      </div>
    </section>
  );
}
