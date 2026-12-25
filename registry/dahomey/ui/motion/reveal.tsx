"use client";

import { motion } from "motion/react";
import * as React from "react";
import { DISTANCE, DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

const OFFSET: Record<RevealDirection, (d: number) => { x?: number; y?: number }> = {
  up: (d) => ({ y: d }),
  down: (d) => ({ y: -d }),
  left: (d) => ({ x: d }),
  right: (d) => ({ x: -d }),
  none: () => ({}),
};

export type RevealProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> & {
  /** Where the content comes from. Default "up". */
  direction?: RevealDirection;
  /** Travel in pixels. Default 14. */
  distance?: number;
  /** Delay in seconds. */
  delay?: number;
  /** Duration in seconds. Default 0.8. */
  duration?: number;
  /** Share of the element in view before it plays, 0 to 1. Default 0.2. */
  threshold?: number;
  /** Play again each time it comes back into view. Default false: once. */
  repeat?: boolean;
  /** Also lift a light blur. Default false. */
  blur?: boolean;
};

/**
 * Content that arrives as it enters the viewport: it fades in and travels a short
 * distance. Plays once by default. Under reduced motion it is simply there.
 */
export function Reveal({
  direction = "up",
  distance = DISTANCE.md,
  delay = 0,
  duration = DURATION.reveal,
  threshold = 0.2,
  repeat = false,
  blur = false,
  style,
  children,
  ...props
}: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen, visible } = useInView(ref, { threshold });
  const shown = repeat ? visible : seen;
  const hidden = { opacity: 0, ...OFFSET[direction](distance), ...(blur ? { filter: "blur(6px)" } : {}) };
  const rest = { opacity: 1, x: 0, y: 0, ...(blur ? { filter: "blur(0px)" } : {}) };

  if (reduced) {
    return (
      <div ref={ref} data-slot="reveal" style={style} {...props}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      ref={ref}
      data-slot="reveal"
      data-state={shown ? "shown" : "hidden"}
      initial={hidden}
      animate={shown ? rest : hidden}
      transition={{ duration: shown ? duration : DURATION.fast, ease: shown ? EASE.arrive : EASE.return, delay: shown ? delay : 0 }}
      style={style}
      {...props}
    >
      {children}
    </motion.div>
  );
}
