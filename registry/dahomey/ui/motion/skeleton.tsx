"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

const PULSE = 1.6;

export type SkeletonProps = {
  /** Position in a group: delays the pulse so a wave runs across the blocks. */
  index?: number;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * A placeholder block that breathes while content loads. Give each block of a group its
 * `index` and the pulse runs across them as a wave. Plain tint, no shimmer gradient.
 * Hidden from screen readers (mark the loading region with `aria-busy`); still under
 * reduced motion.
 */
export function Skeleton({ index = 0, className, style }: SkeletonProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("block rounded-md bg-muted", className)}
      style={style}
      initial={false}
      animate={reduced ? { opacity: 0.7 } : { opacity: [1, 0.45, 1] }}
      transition={reduced ? { duration: 0 } : { duration: PULSE, ease: "easeInOut", repeat: Infinity, delay: (index * 0.09) % PULSE }}
    />
  );
}

/** Lines of text in waiting: the last one shorter, as a paragraph ends. */
export function SkeletonText({ lines = 3, index = 0, className }: { lines?: number; index?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid gap-2", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} index={index + i} className="h-3" style={{ width: i === lines - 1 && lines > 1 ? "62%" : "100%" }} />
      ))}
    </span>
  );
}

export type SkeletonSwapProps = {
  /** True while the content is loading. */
  loading: boolean;
  /** What to show while loading. */
  fallback: React.ReactNode;
  children: React.ReactNode;
  /** Accessible name of the region while it loads. Default « Chargement ». */
  label?: string;
  className?: string;
};

/**
 * Swaps the skeleton for the content when it is ready: the placeholder fades out, the
 * content rises in. The region is `aria-busy` while loading.
 */
export function SkeletonSwap({ loading, fallback, children, label = "Chargement", className }: SkeletonSwapProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <div aria-busy={loading} aria-label={loading ? label : undefined} role={loading ? "status" : undefined} className={cn("grid", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={loading ? "fallback" : "content"}
          className="col-start-1 row-start-1"
          initial={reduced ? false : loading ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? undefined : { opacity: 0, transition: { duration: DURATION.fast } }}
          transition={{ duration: DURATION.slow, ease: EASE.arrive }}
        >
          {loading ? fallback : children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
