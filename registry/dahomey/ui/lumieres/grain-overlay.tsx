"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useShouldAnimate } from "@/components/dahomey/lumieres/gradient-hooks";

export type GrainSize = "fine" | "medium" | "coarse";

const FREQUENCY: Record<GrainSize, number> = { fine: 1.1, medium: 0.8, coarse: 0.55 };

/** A tile of grey noise as an SVG data URI (feTurbulence), to repeat as a background. */
export function grainDataUri(size: GrainSize = "fine", tile = 180): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='${FREQUENCY[size]}' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27")}")`;
}

/** Offsets the grain jumps between, like film frames. */
const FRAMES = ["0% 0%", "-12% 8%", "6% -14%", "-4% 12%", "14% 4%", "-10% -6%"].map((p) => {
  const [x, y] = p.split(" ");
  return { transform: `translate(${x}, ${y})` };
});

export type GrainOverlayProps = {
  /** Strength, 0 to 1. */
  opacity?: number;
  size?: GrainSize;
  /** How the grain mixes with what is under it. */
  blend?: "overlay" | "soft-light" | "multiply" | "screen" | "normal";
  /** Film-like flicker, 12 frames a second. Off under prefers-reduced-motion, off screen and in a hidden tab. */
  animate?: boolean;
  className?: string;
};

/**
 * A layer of film grain over a gradient, a photo or a flat colour: an SVG noise tile, no image
 * file, no canvas. Covers its positioned parent; decoration only (aria-hidden, no pointer events).
 */
export function GrainOverlay({ opacity = 0.18, size = "fine", blend = "overlay", animate = false, className }: GrainOverlayProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const layer = React.useRef<HTMLDivElement>(null);
  const run = useShouldAnimate(box, animate);
  const tile = React.useMemo(() => grainDataUri(size), [size]);

  React.useEffect(() => {
    const el = layer.current;
    if (!run || !el || typeof el.animate !== "function") return;
    const a = el.animate(FRAMES, { duration: 500, iterations: Infinity, easing: "steps(1, end)" });
    return () => a.cancel();
  }, [run]);

  return (
    <div ref={box} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={{ opacity, mixBlendMode: blend }}>
      <div ref={layer} className="absolute -inset-[20%]" style={{ backgroundImage: tile }} />
    </div>
  );
}
