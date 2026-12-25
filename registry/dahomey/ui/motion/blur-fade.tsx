"use client";

/*
 * Adapted from Magic UI's BlurFade (github.com/magicuidesign/magicui), MIT License,
 * Copyright (c) Magic UI. Changes: Dahomey motion tokens, reduced-motion path,
 * no AnimatePresence wrapper, a single blur and offset API.
 */

import { motion, useInView } from "motion/react";
import * as React from "react";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

type DivProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">;

export type BlurFadeProps = DivProps & {
  /** Delay in seconds: give each item of a list its own to cascade. */
  delay?: number;
  /** Duration in seconds. Default 0.6. */
  duration?: number;
  /** Where the content comes from. Default "up". */
  direction?: "up" | "down" | "left" | "right";
  /** Travel in pixels. Default 8. */
  offset?: number;
  /** Blur at the start, CSS length. Default "8px". */
  blur?: string;
  /** Wait until the element enters the viewport. Default true. */
  inView?: boolean;
};

/**
 * Content that comes into focus: it starts blurred, transparent and slightly off,
 * then sharpens into place. Under reduced motion it is simply there.
 */
export function BlurFade({
  delay = 0,
  duration = DURATION.slow,
  direction = "up",
  offset = 8,
  blur = "8px",
  inView = true,
  children,
  ...props
}: BlurFadeProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const seen = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const axis = direction === "left" || direction === "right" ? "x" : "y";
  const sign = direction === "up" || direction === "left" ? 1 : -1;
  const shown = !inView || seen;

  if (reduced) {
    return (
      <div ref={ref} data-slot="blur-fade" {...props}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      ref={ref}
      data-slot="blur-fade"
      initial={{ opacity: 0, [axis]: offset * sign, filter: `blur(${blur})` }}
      animate={shown ? { opacity: 1, [axis]: 0, filter: "blur(0px)" } : undefined}
      transition={{ delay: 0.04 + delay, duration, ease: EASE.arrive }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
