"use client";

/**
 * Avara UI, blocks/GlassPanelBlock.tsx, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils";
import React from "react";
import {
  LiquidGlassSvgFilter,
  LiquidGlassWrapper,
  formatRadius,
} from "../ui/liquid-glass";
import { SurfaceContext, useSurface, type SurfaceVariant } from "./glass-panel-context";

// The surface context and its hook, `useSurface`, live in glass-panel-context.ts.
export type { SurfaceVariant };

// ==========================================
// 1. GLASS BACKDROP — aurora ground + bento grid
// ==========================================
// The surface the panels sit on. Profile Page, Book Appointment and Booking
// Card all build on this pair; it has no opinion about what the page is.

export interface GlassBackdropProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Frosted glass over an aurora, solid cards with a shadow, or liquid-glass refraction. */
  variant?: SurfaceVariant;
  /**
   * Three colours washed behind the glass, top-left / top-right / bottom.
   * Any CSS colour. The defaults are violet, sky and peach. Ignored by `solid`.
   */
  aurora?: [string, string, string];
  /** Optional custom background image URL for liquid-glass variant. */
  bgImage?: string;
  /** Classes for the inner grid — row heights, gaps, a max width. */
  gridClassName?: string;
  /** Classes for the inner LiquidGlassWrapper — controls width ratio on large screens. */
  wrapperClassName?: string;
  /** Dynamic rounding radius for the wrapper/backdrop. Can be a string ("1.5rem", "var(--radius-3xl)") or number (px). */
  radius?: string | number;
}

export function GlassBackdrop({
  className,
  gridClassName,
  wrapperClassName,
  radius,
  children,
  variant = "glass",
  aurora = ["var(--brand-2)", "var(--brand-3)", "var(--primary)"],
  bgImage,
  ...props
}: GlassBackdropProps) {
  if (variant === "liquid-glass") {
    const liquidBg =
      bgImage ||
      "/demo-media/render-envelope.webp";
    const filterId = "glass-blur-profile";

    return (
      <SurfaceContext.Provider value={variant}>
        <div
          data-liquid-glass=""
          className={cn(
            "relative isolate w-full h-auto min-h-0 lg:h-full lg:min-h-[560px] flex flex-col justify-center overflow-hidden rounded-[var(--radius-3xl,2rem)] border border-white/10 text-white p-4 sm:p-6",
            className,
          )}
          {...props}
        >
          {/* Full-bleed background image - spans 100% width and height of outer container, completely unwrapped */}
          <LiquidGlassSvgFilter id={filterId} bgImage={liquidBg} />
          <img
            src={liquidBg}
            alt=""
            aria-hidden="true"
            style={radius ? { borderRadius: formatRadius(radius) } : undefined}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none z-0 rounded-[inherit]"
          />

          {/* LiquidGlassWrapper wraps ONLY the component grid area */}
          <LiquidGlassWrapper
            radius={radius ?? "var(--radius-3xl, 1.75rem)"}
            bgImage={liquidBg}
            filterId={filterId}
            contrastOverlayClassName="bg-black/15 "
            className={cn(
              "relative z-10 w-full lg:w-[40%] lg:max-w-[40%] mx-auto text-white transition-all duration-300 p-1 sm:p-2 [--foreground:#ffffff] [--muted-foreground:rgba(255,255,255,0.85)]",
              wrapperClassName,
            )}
          >
            <div
              className={cn(
                "grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 text-white",
                gridClassName,
              )}
            >
              {children}
            </div>
          </LiquidGlassWrapper>
        </div>
      </SurfaceContext.Provider>
    );
  }

  return (
    <SurfaceContext.Provider value={variant}>
      <div
        className={cn(
          "relative isolate w-full overflow-hidden bg-background text-foreground",
          className,
        )}
        {...props}
      >
        {/* The blobs are what the glass blurs. They sit still — the only thing
          that moves on this page is the live marker on the dial. */}
        {variant === "glass" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <span
              style={{ background: aurora[0] }}
              className="hidden absolute -left-32 -top-32 size-[32rem] rounded-full opacity-80 blur-3xl dark:opacity-35"
            />
            <span
              style={{ background: aurora[1] }}
              className="hidden absolute -right-24 top-16 size-[28rem] rounded-full opacity-80 blur-3xl dark:opacity-35"
            />
            <span
              style={{ background: aurora[2] }}
              className="hidden absolute -bottom-40 left-1/3 size-[32rem] rounded-full opacity-70 blur-3xl dark:opacity-30"
            />
          </div>
        )}

        <div className={cn("grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-6 lg:grid-cols-12", gridClassName)}>
          {children}
        </div>
      </div>
    </SurfaceContext.Provider>
  );
}

// ==========================================
// 2. GLASS PANEL — one recipe, four shapes
// ==========================================
export type GlassShape = "slab" | "tile" | "disc" | "capsule";

const SHAPES: Record<GlassShape, string> = {
  /** Hero-level surface. */
  slab: "rounded-[var(--radius-3xl,2rem)]",
  /** Everyday content tile. */
  tile: "rounded-[var(--radius-2xl,1.5rem)]",
  /** A circle — for a single number or an icon. */
  disc: "aspect-square rounded-full",
  /** Chips, action bars, anything one line tall. */
  capsule: "rounded-full",
};

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  shape?: GlassShape;
  /** Lifts on hover and shows a pointer — for panels that open something. */
  interactive?: boolean;
  /** Override the surface set by the enclosing `GlassBackdrop`. */
  variant?: SurfaceVariant;
  /** Optional custom rounding radius override. */
  radius?: string | number;
}

const SURFACES: Record<SurfaceVariant, { base: string; hover: string }> = {
  glass: {
    base:
      "border border-card/70 bg-card/55" +
      "dark:border-foreground/10 dark:bg-foreground/[0.06]",
    hover: "hover:bg-card/70 dark:hover:bg-foreground/[0.09]",
  },
  solid: {
    base:
      "border border-border bg-card" +
      "",
    hover:
      "",
  },
  "liquid-glass": {
    base:
      "border border-white/35 bg-white/15 text-white ",
    hover: "hover:bg-white/25 hover:border-white/50",
  },
};

export function GlassPanel({
  shape = "tile",
  interactive = false,
  variant,
  radius,
  className,
  style,
  children,
  ...props
}: GlassPanelProps) {
  const inherited = useSurface();
  const surface = SURFACES[variant ?? inherited];
  const formattedRadius = formatRadius(radius);
  return (
    <div
      style={formattedRadius ? { borderRadius: formattedRadius, ...style } : style}
      className={cn(
        "relative",
        surface.base,
        SHAPES[shape],
        interactive &&
          cn(
            "cursor-pointer transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            surface.hover,
          ),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
