"use client";

import { animate } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { decimalsOf, formatNumber, type NumberFormat } from "@/components/dahomey/motion/format-number";
import { EASE } from "@/components/dahomey/motion/motion-tokens";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type AnimatedNumberProps = NumberFormat & {
  /** The value to show. */
  value: number;
  /** Where the first count starts. Default 0. */
  from?: number;
  /** Seconds of travel. Default 0.9. */
  duration?: number;
  className?: string;
};

/**
 * A number that travels to its value instead of jumping: it counts up when it enters the
 * viewport, then glides from the old value to the new one whenever it changes. Keeps the
 * same decimals all the way, in tabular figures so the width holds. Screen readers get the
 * final value only; under reduced motion it is shown at once.
 */
export function AnimatedNumber({ value, from = 0, duration = 0.9, className, ...format }: AnimatedNumberProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen } = useInView(ref, { threshold: 0.4 });
  const decimals = format.decimals ?? Math.max(decimalsOf(value), decimalsOf(from));
  const fmt = { ...format, decimals };
  const [shown, setShown] = React.useState(from);
  const current = React.useRef(from);

  React.useEffect(() => {
    if (!seen) return;
    if (reduced) {
      // Rendered straight from `value`; only remember where the next count starts.
      current.current = value;
      return;
    }
    const controls = animate(current.current, value, {
      duration,
      ease: EASE.arrive,
      onUpdate: (v) => {
        current.current = v;
        setShown(v);
      },
    });
    return () => controls.stop();
  }, [value, seen, reduced, duration]);

  return (
    <span ref={ref} data-slot="animated-number" className={cn("tabular-nums", className)}>
      <span className="sr-only">{formatNumber(value, fmt)}</span>
      <span aria-hidden="true">{formatNumber(reduced ? value : shown, fmt)}</span>
    </span>
  );
}
