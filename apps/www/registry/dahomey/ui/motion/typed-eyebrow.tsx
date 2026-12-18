"use client";

import { motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type TypeTiming = {
  /** Milliseconds per typed character. */
  type: number;
  /** Milliseconds a full phrase stays. */
  hold: number;
  /** Milliseconds per erased character. */
  erase: number;
  /** Milliseconds of blank between two phrases. */
  gap: number;
};

export const TYPE_TIMING: TypeTiming = { type: 55, hold: 2400, erase: 24, gap: 380 };

export type TypeFrame = { index: number; text: string; phase: "type" | "hold" | "erase" | "gap" };

/**
 * What a typewriter shows `ms` milliseconds after it started, cycling through `phrases`:
 * type, hold, erase, gap, next phrase. A pure function of time, so pausing and resuming
 * is only a matter of keeping the elapsed time.
 */
export function typeFrame(phrases: readonly string[], ms: number, timing: TypeTiming = TYPE_TIMING): TypeFrame {
  const list = phrases.filter((p) => p.length > 0);
  if (list.length === 0) return { index: 0, text: "", phase: "gap" };
  const spans = list.map((p) => [...p].length * (timing.type + timing.erase) + timing.hold + timing.gap);
  const total = spans.reduce((a, b) => a + b, 0);
  let t = Number.isFinite(ms) ? ((ms % total) + total) % total : 0;
  let index = 0;
  while (index < list.length - 1 && t >= spans[index]) t -= spans[index++];
  const chars = [...list[index]];
  const typing = chars.length * timing.type;
  if (t < typing) return { index, text: chars.slice(0, Math.floor(t / timing.type) + 1).join(""), phase: "type" };
  t -= typing;
  if (t < timing.hold) return { index, text: list[index], phase: "hold" };
  t -= timing.hold;
  const erasing = chars.length * timing.erase;
  if (t < erasing) return { index, text: chars.slice(0, chars.length - Math.floor(t / timing.erase) - 1).join(""), phase: "erase" };
  return { index, text: "", phase: "gap" };
}

export type TypedEyebrowProps = {
  /** One phrase types once; several loop: type, hold, erase, next. */
  phrases: readonly string[];
  /** Typing rhythm. */
  timing?: Partial<TypeTiming>;
  /** Show the dotted rule that marches after the text. Default true. */
  dots?: boolean;
  className?: string;
};

/**
 * A section eyebrow that types itself: a small diamond, the text typed in with a block
 * caret, then a dotted rule that marches. Several phrases loop, paused off screen.
 * Screen readers get the first phrase; under reduced motion it is shown still.
 */
export function TypedEyebrow({ phrases, timing, dots = true, className }: TypedEyebrowProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen, visible } = useInView(ref, { threshold: 0.6 });
  const list = phrases.filter((p) => p.length > 0);
  const first = list[0] ?? "";
  const loop = list.length > 1;
  const rhythm = { ...TYPE_TIMING, ...timing };
  const once = [...first].length * rhythm.type;
  const [ms, setMs] = React.useState(0);
  const elapsed = React.useRef(0);

  React.useEffect(() => {
    if (reduced || !seen || !visible) return;
    if (!loop && elapsed.current >= once) return;
    const start = performance.now() - elapsed.current;
    let raf = 0;
    const tick = (now: number) => {
      elapsed.current = now - start;
      setMs(elapsed.current);
      if (loop || elapsed.current < once) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, seen, visible, loop, once]);

  const text = reduced ? first : !seen ? "" : loop ? typeFrame(list, ms, rhythm).text : typeFrame([first], Math.min(ms, once - 1), rhythm).text;

  return (
    <div ref={ref} data-slot="typed-eyebrow" className={cn("flex h-8 w-full max-w-[440px] items-center gap-3 font-mono text-[13px] font-medium whitespace-nowrap", className)}>
      <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 text-primary">
        <path d="M6 1 11 6 6 11 1 6Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      <span className="sr-only">{first}</span>
      <span aria-hidden="true" className="min-w-0 overflow-hidden">
        {text}
        {!reduced && (
          <motion.span
            className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.16em] bg-primary"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
          />
        )}
      </span>
      {dots && <DotRule still={reduced || !visible} />}
    </div>
  );
}

/** A dotted rule; a soft dip in opacity marches along it. */
function DotRule({ still }: { still: boolean }) {
  const count = 28;
  return (
    <span aria-hidden="true" className="flex min-w-6 flex-1 items-center justify-between overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          className="size-[2px] shrink-0 rounded-full bg-current opacity-50"
          animate={still ? { opacity: 0.5 } : { opacity: [0.55, 0.12, 0.55] }}
          transition={still ? { duration: 0 } : { duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: (i / count) * 1.6, repeatDelay: 1.2 }}
        />
      ))}
    </span>
  );
}
