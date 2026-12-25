"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type ScrollProgressProps = {
  /** "bar": a hairline across the top. "ruler": a graduated ruler on the side, with the percentage. Default "bar". */
  variant?: "bar" | "ruler";
  /** The scrolling element; default the page. */
  container?: React.RefObject<HTMLElement | null>;
  /** Side of the ruler. Default "right". */
  side?: "left" | "right";
  /** Number of graduations on the ruler. Default 41. */
  ticks?: number;
  /** Height of the ruler in pixels. Default 180. */
  height?: number;
  /** Accessible name. Default « Progression de la lecture ». */
  label?: string;
  className?: string;
};

/**
 * How far the reader is through a page or a scrolling panel: a hairline that fills across
 * the top, or a graduated ruler on the side whose ticks light up, the percentage riding
 * along. Exposed as a progressbar; under reduced motion it follows the scroll without easing.
 */
export function ScrollProgress({
  variant = "bar",
  container,
  side = "right",
  ticks = 41,
  height = 180,
  label = "Progression de la lecture",
  className,
}: ScrollProgressProps) {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const smooth = useSpring(scrollYProgress, SPRING.follow);
  const progress = reduced ? scrollYProgress : smooth;
  const [percent, setPercent] = React.useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPercent(Math.round(v * 100)));
  const fill = useTransform(progress, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);
  const position = container ? "absolute" : "fixed";

  const a11y = { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": percent } as const;

  if (variant === "bar") {
    return (
      <div {...a11y} data-slot="scroll-progress" data-variant="bar" className={cn(position, "inset-x-0 top-0 z-50 h-0.5 bg-transparent", className)}>
        <motion.div className="h-full origin-left bg-primary" style={{ scaleX: progress }} />
      </div>
    );
  }

  return (
    <div
      {...a11y}
      data-slot="scroll-progress"
      data-variant="ruler"
      className={cn(position, "top-1/2 z-50 -translate-y-1/2 select-none", side === "right" ? "right-3" : "left-3", className)}
      style={{ height }}
    >
      <div className="relative h-full w-3.5">
        <Ticks count={ticks} className="text-foreground/20" />
        <motion.div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: fill }}>
          <div style={{ height }}>
            <Ticks count={ticks} className="text-foreground" />
          </div>
        </motion.div>
        <motion.div
          aria-hidden="true"
          className={cn("absolute flex -translate-y-1/2 items-center gap-1", side === "right" ? "right-full flex-row-reverse pr-1.5" : "left-full pl-1.5")}
          style={{ top: fill }}
        >
          <span className="h-px w-2 bg-foreground" />
          <span className="font-mono text-[11px] font-medium tabular-nums">{percent}</span>
        </motion.div>
      </div>
    </div>
  );
}

/** Graduations: one in five is longer. */
function Ticks({ count, className }: { count: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex h-full flex-col justify-between", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cn("block h-px bg-current", i % 5 === 0 ? "w-full" : "ml-auto w-1/2")} />
      ))}
    </div>
  );
}
