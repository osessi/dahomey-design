"use client";

import { motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatNumber, glyphKeys, glyphs, type NumberFormat } from "@/components/dahomey/motion/format-number";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type OdometerProps = NumberFormat & {
  /** The value to show. */
  value: number;
  /** Seconds a column takes to roll. Default 1.1. */
  duration?: number;
  /** Seconds between two columns, left to right. Default 0.06. */
  step?: number;
  className?: string;
};

/**
 * A number on rollers: each digit is a column that rolls to its value when the number
 * enters the viewport, and again whenever it changes. Locale grouping, decimals, prefix
 * and suffix. Screen readers get the formatted number; under reduced motion it is still.
 */
export function Odometer({ value, duration = 1.1, step = 0.06, className, ...format }: OdometerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen } = useInView(ref, { threshold: 0.4 });
  const text = formatNumber(value, format);
  const list = glyphs(text);
  const keys = glyphKeys(list);

  return (
    <span ref={ref} data-slot="odometer" className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {list.map((glyph, i) =>
          glyph.kind === "symbol" ? (
            <span key={keys[i]} className="whitespace-pre">
              {glyph.char}
            </span>
          ) : (
            <span key={keys[i]} className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]">
              {/* Sizes the column to the widest digit, so the number never shifts. */}
              <span className="invisible block">0</span>
              {reduced ? (
                <span className="absolute inset-0 block">{glyph.digit}</span>
              ) : (
                <motion.span
                  className="absolute inset-x-0 top-0 flex flex-col"
                  initial={{ y: "0%" }}
                  animate={{ y: `${-(seen ? glyph.digit : 0) * 10}%` }}
                  transition={{ duration, ease: [0.2, 0.9, 0.25, 1], delay: seen ? i * step : 0 }}
                >
                  {DIGITS.map((d) => (
                    <span key={d} className="block h-[1.15em]">
                      {d}
                    </span>
                  ))}
                </motion.span>
              )}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
