"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useShouldAnimate } from "@/components/dahomey/lumieres/gradient-hooks";

/** The primary, a lighter step of it and a touch of the second colour: one family of hues. */
const THEME_BORDER = [
  "var(--primary)",
  "color-mix(in oklab, var(--primary) 45%, var(--background))",
  "color-mix(in oklab, var(--primary) 60%, var(--brand-2, var(--primary)))",
];

export type GradientBorderProps = {
  children: React.ReactNode;
  /** 2 to 8 CSS colours. Defaults to shades of the theme's primary. */
  colors?: string[];
  /** Border width, in px. */
  width?: number;
  /** Outer corner radius, in px; the inside follows. */
  radius?: number;
  /** The colours turn slowly around the edge. */
  animate?: boolean;
  /** One turn, in seconds. */
  duration?: number;
  /** Only part of the edge is lit: a short arc of colour that travels round (with animate). */
  arc?: boolean;
  className?: string;
  /** Classes of the inner surface (its background is the card colour by default). */
  innerClassName?: string;
};

/**
 * A border drawn with a gradient around any content, at any radius: a padded frame whose
 * background is a conic gradient, with the content on its own surface inside. Animated, the
 * gradient turns (a transform, so it stays smooth); it stops under prefers-reduced-motion, off
 * screen and in a hidden tab. The border is decoration; the content keeps its own semantics.
 */
export function GradientBorder({ children, colors = THEME_BORDER, width = 1, radius = 16, animate = false, duration = 8, arc = false, className, innerClassName }: GradientBorderProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const spin = React.useRef<HTMLDivElement>(null);
  const run = useShouldAnimate(ref, animate);
  // The turning square covers the frame's diagonal, so no corner is ever left bare.
  const [side, setSide] = React.useState<number | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setSide(Math.ceil(Math.hypot(entry.contentRect.width + width * 2, entry.contentRect.height + width * 2)) + 4));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  const ring = arc
    ? `conic-gradient(in oklab from 0deg, transparent 0deg, transparent 250deg, ${colors.map((c, i) => `${c} ${250 + ((i + 1) / colors.length) * 100}deg`).join(", ")}, transparent 360deg)`
    : `conic-gradient(in oklab from 0deg, ${[...colors, colors[0]].join(", ")})`;

  React.useEffect(() => {
    const el = spin.current;
    if (!run || !el || typeof el.animate !== "function") return;
    const a = el.animate([{ transform: "translate(-50%, -50%) rotate(0turn)" }, { transform: "translate(-50%, -50%) rotate(1turn)" }], {
      duration: duration * 1000,
      iterations: Infinity,
      easing: "linear",
    });
    return () => a.cancel();
  }, [run, duration]);

  return (
    <div
      ref={ref}
      className={cn("relative isolate overflow-hidden forced-colors:border forced-colors:border-[CanvasText]", className)}
      style={{ borderRadius: radius, padding: width }}
    >
      <div
        ref={spin}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[300%] forced-colors:hidden"
        style={{ background: ring, transform: "translate(-50%, -50%)", ...(side ? { width: side, height: side } : null) }}
      />
      <div className={cn("relative h-full bg-card text-card-foreground", innerClassName)} style={{ borderRadius: Math.max(0, radius - width) }}>
        {children}
      </div>
    </div>
  );
}
