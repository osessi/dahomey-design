"use client";

/*
 * Adapted from Magic UI's AnimatedList (github.com/magicuidesign/magicui), MIT License,
 * Copyright (c) Magic UI. Changes: Dahomey springs, a cap on visible items,
 * a pause off screen, reduced-motion path, list semantics.
 */

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/dahomey/motion/motion-tokens";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type AnimatedListProps = {
  /** The items, in arrival order: each needs a stable `key`. */
  children: React.ReactNode;
  /** Milliseconds between two arrivals. Default 1400. */
  interval?: number;
  /** Most items shown at once; older ones leave at the bottom. Default: all. */
  max?: number;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
};

/**
 * A list whose items arrive one by one, newest on top, the others making room with a
 * spring: notifications, activity, live events. Waits until it is on screen; under
 * reduced motion every item is there at once.
 */
export function AnimatedList({ children, interval = 1400, max, label, className }: AnimatedListProps) {
  const ref = React.useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();
  const { visible } = useInView(ref, { threshold: 0.2 });
  const items = React.Children.toArray(children);
  const [count, setCount] = React.useState(1);

  React.useEffect(() => {
    if (reduced || !visible || count >= items.length) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), interval);
    return () => window.clearTimeout(timer);
  }, [reduced, visible, count, items.length, interval]);

  const shown = [...(reduced ? items : items.slice(0, count))].reverse().slice(0, max ?? items.length);

  return (
    <ul ref={ref} aria-label={label} data-slot="animated-list" className={cn("flex flex-col gap-2.5", className)}>
      <AnimatePresence initial={false}>
        {shown.map((item) => (
          <motion.li
            key={(item as React.ReactElement).key}
            layout={!reduced}
            initial={reduced ? false : { opacity: 0, scale: 0.92, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
            transition={SPRING.settle}
            style={{ originY: 0 }}
          >
            {item}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
