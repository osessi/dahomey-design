"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { bounceKeyframes } from "@/components/dahomey/refined/refined-screens-core";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

/**
 * A loader of balls dropped on a line, bouncing as real balls do: each bounce keeps part of its
 * speed, the bounces shorten and quicken, the ball squashes on impact, then rests and drops
 * again. The motion is worked out once (no physics running each frame) and played by the
 * browser; with several balls the drops follow one another like a wave. A status with its label;
 * under prefers-reduced-motion the balls rest on the line and only the label is read.
 */
export function BounceLoader({
  balls = 5,
  height = 56,
  size = 10,
  restitution = 0.58,
  duration = 1800,
  label = "Chargement",
  showLabel = false,
  className,
}: {
  /** How many balls, 1 to 9. */
  balls?: number;
  /** The drop height, in px. */
  height?: number;
  /** A ball's diameter, in px. */
  size?: number;
  /** How much speed a bounce keeps, 0.1 to 0.9. */
  restitution?: number;
  /** One loop, in ms. */
  duration?: number;
  label?: string;
  /** Writes the label under the line as well as for assistive tech. */
  showLabel?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const count = Math.max(1, Math.min(9, Math.round(balls)));
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const frames = React.useMemo(() => bounceKeyframes(restitution, 4), [restitution]);

  React.useEffect(() => {
    if (reduced) return;
    const anims: Animation[] = [];
    refs.current.slice(0, count).forEach((el, i) => {
      if (!el?.animate) return;
      const keyframes = frames.map((f) => ({
        offset: f.offset,
        transform: `translateY(${-(f.y * height).toFixed(2)}px) scale(${(1 + f.squash * 0.38).toFixed(3)}, ${(1 - f.squash * 0.32).toFixed(3)})`,
        easing: "linear",
      }));
      anims.push(el.animate(keyframes, { duration, iterations: Infinity, delay: -((count - i) * duration) / (count * 2.2) }));
    });
    return () => anims.forEach((a) => a.cancel());
  }, [reduced, frames, height, duration, count]);

  const gap = size * 1.1;
  const width = count * size + (count - 1) * gap;

  return (
    <div role="status" aria-live="polite" className={cn("inline-grid justify-items-center gap-3 text-foreground", className)}>
      <span aria-hidden="true" className="relative block" style={{ width: width + size * 2, height: height + size + 2 }}>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="absolute bottom-[2px] block rounded-full bg-primary"
            style={{ width: size, height: size, left: size + i * (size + gap), transformOrigin: "50% 100%" }}
          />
        ))}
        {/* The floor. */}
        <span className="absolute inset-x-0 bottom-0 h-px bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
        <span className="absolute bottom-0 left-0 h-[5px] w-px bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
        <span className="absolute right-0 bottom-0 h-[5px] w-px bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
      </span>
      <span className={showLabel ? "font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase" : "sr-only"}>{label}</span>
    </div>
  );
}
