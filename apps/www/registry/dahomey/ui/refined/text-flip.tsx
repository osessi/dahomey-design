"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

/** The word shown after `ticks` changes, and whether the run is over (it rests on the first word). */
export function flipState(ticks: number, count: number, rounds: number) {
  if (count <= 0) return { index: 0, done: true };
  const limit = Number.isFinite(rounds) ? Math.max(1, rounds) * count : Infinity;
  if (ticks >= limit) return { index: 0, done: true };
  return { index: ticks % count, done: false };
}

/**
 * A word in a sentence that changes in place: the letters of the next word rise in one after the
 * other while the box springs to the new width, on a tinted chip in the theme colour. It turns
 * `rounds` times then rests on the first word; it waits under the pointer, off screen and in a
 * hidden tab. Assistive tech reads every word once, as a list. Under prefers-reduced-motion it
 * shows the first word, still.
 */
export function TextFlip({
  words,
  interval = 2400,
  rounds = 4,
  tone = "primary",
  className,
}: {
  words: string[];
  /** Time on each word, in ms. */
  interval?: number;
  /** Full turns before it rests on the first word (Infinity to keep going). */
  rounds?: number;
  tone?: "primary" | "brand-2" | "brand-3" | "neutral";
  className?: string;
}) {
  const box = React.useRef<HTMLSpanElement>(null);
  const sizer = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = React.useState<number[]>([]);
  const [ticks, setTicks] = React.useState(0);
  const [hover, setHover] = React.useState(false);
  const visible = useOnScreen(box, 0.3);
  const reduced = useReducedMotionPref();
  const { index, done } = flipState(ticks, words.length, rounds);
  const running = visible && !hover && !reduced && !done;

  React.useLayoutEffect(() => {
    const read = () => setWidths(sizer.current.map((el) => el?.getBoundingClientRect().width ?? 0));
    read();
    if (typeof document !== "undefined" && document.fonts?.ready) document.fonts.ready.then(read).catch(() => {});
  }, [words]);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setTicks((t) => t + 1);
    }, interval);
    return () => window.clearInterval(id);
  }, [running, interval]);

  const color =
    tone === "neutral"
      ? "var(--foreground)"
      : `var(--${tone})`;
  const word = words[index] ?? "";

  return (
    <span ref={box} className={cn("relative inline-block align-baseline", className)} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="invisible absolute top-0 left-0 whitespace-nowrap">
        {words.map((w, i) => (
          <span
            key={w}
            ref={(el) => {
              sizer.current[i] = el;
            }}
            className="absolute px-[0.3em] whitespace-nowrap"
          >
            {w}
          </span>
        ))}
      </span>
      <motion.span
        aria-hidden="true"
        className="relative inline-flex overflow-hidden rounded-[0.22em] px-[0.3em] whitespace-nowrap"
        style={{
          // An inline box that clips sits its bottom edge on the baseline: drop it to the descender.
          verticalAlign: "-0.2em",
          backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)`,
          color: tone === "neutral" ? undefined : `color-mix(in oklab, ${color}, var(--foreground) 22%)`,
          boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} 30%, transparent)`,
        }}
        initial={false}
        animate={widths[index] ? { width: widths[index] } : undefined}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={word} className="inline-flex">
            {[...word].map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block whitespace-pre"
                initial={reduced ? false : { y: "0.9em", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? undefined : { y: "-0.9em", opacity: 0, transition: { duration: 0.18 } }}
                transition={{ delay: i * 0.025, duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}
