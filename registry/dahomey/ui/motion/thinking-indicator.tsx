"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

/**
 * A closed, smooth blob through `radii.length` points around (12, 12), as cubic Béziers
 * (Catmull-Rom). Every blob has the same commands, so Motion can morph one into another.
 */
export function blobPath(radii: readonly number[]): string {
  const n = radii.length;
  const pts = radii.map((r, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [12 + r * Math.cos(a), 12 + r * Math.sin(a)] as const;
  });
  const at = (i: number) => pts[((i % n) + n) % n];
  const f = (v: number) => v.toFixed(2);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

const ROUND = blobPath([8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4, 8.4]);
const SHAPES = [ROUND, blobPath([9.6, 7.7, 9.1, 7.4, 9.8, 7.9, 8.9, 7.6]), ROUND, blobPath([7.8, 9.5, 7.6, 9.7, 7.9, 9.2, 7.4, 9.6]), ROUND];

export type ThinkingIndicatorProps = {
  /** What is going on, in turn: « Réflexion », « Recherche », « Rédaction ». */
  words: readonly string[];
  /** Milliseconds each word stays. Default 2600. */
  interval?: number;
  /** Show the morphing shape before the words. Default true. */
  shape?: boolean;
  className?: string;
};

/**
 * Says that an assistant is at work: a soft shape that breathes and turns, and words
 * that take turns, a light running through their letters. Announced as a status (the
 * first word); under reduced motion the shape is still and the first word stays.
 */
export function ThinkingIndicator({ words, interval = 2600, shape = true, className }: ThinkingIndicatorProps) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = React.useState(0);
  const list = words.filter((w) => w.length > 0);
  const word = list.length ? list[index % list.length] : "";
  const longest = list.reduce((a, b) => (b.length > a.length ? b : a), "");

  React.useEffect(() => {
    if (reduced || list.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => i + 1), interval);
    return () => window.clearInterval(timer);
  }, [reduced, list.length, interval]);

  return (
    <div role="status" data-slot="thinking-indicator" className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span className="sr-only">{list[0] ?? ""}…</span>
      {shape && (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.25em] shrink-0 text-primary">
          {reduced ? (
            <path d={ROUND} fill="currentColor" />
          ) : (
            <motion.path
              fill="currentColor"
              initial={{ d: ROUND }}
              animate={{ d: SHAPES, rotate: 360, scale: [0.9, 1, 0.92, 1, 0.9] }}
              style={{ transformBox: "view-box", transformOrigin: "center" }}
              transition={{
                d: { duration: 3.6, ease: "easeInOut", repeat: Infinity },
                scale: { duration: 3.6, ease: "easeInOut", repeat: Infinity },
                rotate: { duration: 7.2, ease: "linear", repeat: Infinity },
              }}
            />
          )}
        </svg>
      )}
      {list.length > 0 && (
        <span aria-hidden="true" className="inline-grid overflow-hidden">
          <span className="invisible col-start-1 row-start-1">{longest}</span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={word}
              className="col-start-1 row-start-1 whitespace-nowrap"
              initial={reduced ? false : { y: "80%", opacity: 0, filter: "blur(3px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: "-80%", opacity: 0, filter: "blur(3px)", transition: { duration: 0.2, ease: EASE.return } }}
              transition={{ y: { type: "spring", stiffness: 420, damping: 34 }, default: { duration: 0.28, ease: EASE.return } }}
            >
              {[...word].map((char, i) => (
                <motion.span
                  key={i}
                  className="inline-block whitespace-pre"
                  animate={reduced ? undefined : { opacity: [0.45, 1, 0.45] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.06, repeatDelay: 0.4 }}
                >
                  {char}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </div>
  );
}
