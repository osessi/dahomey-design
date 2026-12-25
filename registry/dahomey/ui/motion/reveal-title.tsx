"use client";

import { motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

/** A title's lines: the given list, or a string cut after each sentence. */
export function titleLines(title: string | readonly string[]): string[] {
  if (typeof title !== "string") return title.filter((l) => l.length > 0);
  return title.split(/(?<=[.!?…])\s+/).filter((l) => l.length > 0);
}

export type RevealTitleProps = {
  /** The title: one string (cut after each sentence) or one string per line. */
  lines: string | readonly string[];
  /** Heading level. Default "h2". */
  as?: "h1" | "h2" | "h3" | "p";
  /** Seconds between two lines. Default 0.1. */
  step?: number;
  /** Delay before the first line, in seconds. */
  delay?: number;
  id?: string;
  className?: string;
};

/**
 * A heading whose lines rise out of a mask, one after the other, as it enters the
 * viewport. The text is a real heading, read whole by screen readers; under reduced
 * motion the lines are simply there.
 */
export function RevealTitle({ lines, as: Tag = "h2", step = 0.1, delay = 0.1, id, className }: RevealTitleProps) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen } = useInView(ref, { threshold: 0.3 });
  const list = titleLines(lines);

  return (
    <Tag ref={ref} id={id} data-slot="reveal-title" data-state={seen || reduced ? "shown" : "hidden"} className={cn("text-balance", className)}>
      {list.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
          {reduced ? (
            <span className="block">{line}</span>
          ) : (
            <motion.span
              className="block will-change-transform"
              initial={{ y: "110%" }}
              animate={{ y: seen ? "0%" : "110%" }}
              transition={{ duration: DURATION.reveal + 0.1, ease: EASE.arrive, delay: seen ? delay + index * step : 0 }}
            >
              {line}
            </motion.span>
          )}
          {index < list.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
