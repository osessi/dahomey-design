"use client";

import { motion, type Variants } from "motion/react";
import * as React from "react";
import { DISTANCE, DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

type DivProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">;

const ReducedContext = React.createContext(false);

export type StaggerProps = DivProps & {
  /** Seconds between two items. Default 0.06. */
  step?: number;
  /** Delay before the first item, in seconds. */
  delay?: number;
  /** Share of the group in view before it plays, 0 to 1. Default 0.15. */
  threshold?: number;
  /** Render as a list (`ul`, `ol`) instead of a `div`. */
  as?: "div" | "ul" | "ol";
};

/**
 * A group whose items arrive one after the other when it enters the viewport.
 * Wrap each child in `StaggerItem`. Under reduced motion everything is there at once.
 */
export function Stagger({ step = 0.06, delay = 0, threshold = 0.15, as = "div", children, ...props }: StaggerProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen } = useInView(ref, { threshold });
  const variants: Variants = {
    hidden: {},
    shown: { transition: { staggerChildren: step, delayChildren: delay } },
  };
  const Tag = motion[as] as typeof motion.div;
  return (
    <ReducedContext.Provider value={reduced}>
      <Tag
        ref={ref}
        data-slot="stagger"
        data-state={seen || reduced ? "shown" : "hidden"}
        variants={variants}
        initial={reduced ? false : "hidden"}
        animate={seen || reduced ? "shown" : "hidden"}
        {...props}
      >
        {children}
      </Tag>
    </ReducedContext.Provider>
  );
}

export type StaggerItemProps = DivProps & {
  /** Travel in pixels, upward. Default 14. */
  distance?: number;
  /** Render as a list item inside a `Stagger as="ul"`. */
  as?: "div" | "li";
};

/** One item of a `Stagger` group. */
export function StaggerItem({ distance = DISTANCE.md, as = "div", children, ...props }: StaggerItemProps) {
  const reduced = React.useContext(ReducedContext);
  const variants: Variants = reduced
    ? { hidden: { opacity: 1 }, shown: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: distance },
        shown: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE.arrive } },
      };
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag data-slot="stagger-item" variants={variants} {...props}>
      {children}
    </Tag>
  );
}
