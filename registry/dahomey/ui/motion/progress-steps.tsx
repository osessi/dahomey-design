"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE, SPRING } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

/** A rosette (eight lobes) in a 24×24 box: Dahomey's mark for a finished step. */
function rosette(): string {
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / 8 - Math.PI / 2;
    return `${(12 + 9.6 * Math.cos(a)).toFixed(2)} ${(12 + 9.6 * Math.sin(a)).toFixed(2)}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= 8; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
const ROSETTE = rosette();

/**
 * Which step is at work after `elapsed` ms, one step every `interval` ms. The last step
 * holds until the work is `done`, so the sequence never finishes before the work does.
 * Returns the steps' length once everything is done.
 */
export function currentStep(count: number, elapsed: number, interval: number, done: boolean): number {
  if (count === 0) return 0;
  const reached = Math.min(count - 1, Math.floor(Math.max(0, elapsed) / interval));
  return done && reached === count - 1 ? count : reached;
}

export type ProgressStepsProps = {
  /** What the work does, in order: « Lecture du fichier », « Vérification »… */
  steps: readonly string[];
  /** True once the work is finished: the last step completes and `doneLabel` appears. */
  done?: boolean;
  /** Milliseconds each step stays at work at least. Default 1100. */
  interval?: number;
  /** Line shown once everything is done. */
  doneLabel?: string;
  className?: string;
};

/**
 * Narrates a wait: the steps of the work appear one after the other, the step at work
 * turns a small spinner, a finished step earns the rosette. The last step holds until
 * the work is really done. Each change is announced politely; under reduced motion the
 * steps change without animation.
 */
export function ProgressSteps({ steps, done = false, interval = 1100, doneLabel, className }: ProgressStepsProps) {
  const reduced = usePrefersReducedMotion();
  const [elapsed, setElapsed] = React.useState(0);
  const index = currentStep(steps.length, elapsed, interval, done);
  const finished = index >= steps.length;

  React.useEffect(() => {
    if (finished) return;
    const start = performance.now() - elapsed;
    const timer = window.setInterval(() => setElapsed(performance.now() - start), 100);
    return () => window.clearInterval(timer);
    // The clock restarts only when the work finishes or the steps change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, steps.length]);

  const announcement = finished ? (doneLabel ?? steps.at(-1) ?? "") : (steps[index] ?? "");
  const enter = reduced ? false : { opacity: 0, y: 6 };

  return (
    <div data-slot="progress-steps" data-step={index} className={cn("grid gap-3", className)}>
      <p className="sr-only" role="status">
        {announcement}
      </p>
      <ol aria-hidden="true" className="grid gap-3">
        {steps.map((step, i) =>
          i > index ? null : (
            <motion.li key={step} initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: DURATION.slow, ease: EASE.arrive }} className="flex items-center gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {i < index ? (
                    <motion.svg
                      key="done"
                      viewBox="0 0 24 24"
                      className="size-5"
                      initial={reduced ? false : { scale: 0.3, opacity: 0, rotate: -40 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={SPRING.pop}
                    >
                      <path d={ROSETTE} className="fill-primary" />
                      <path d="M7.9 12.3l2.8 2.8 5.4-5.8" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" />
                    </motion.svg>
                  ) : (
                    <motion.svg key="work" viewBox="0 0 24 24" className="size-4 text-primary" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}>
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
                      <motion.circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="14 43"
                        style={{ originX: "50%", originY: "50%" }}
                        animate={reduced ? undefined : { rotate: 360 }}
                        transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
                      />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </span>
              <span className={cn("text-sm transition-colors duration-300", i < index ? "text-muted-foreground" : "font-medium text-foreground")}>{step}</span>
            </motion.li>
          ),
        )}
        {finished && doneLabel && (
          <motion.li
            key="__done"
            initial={enter}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.slow, ease: EASE.arrive, delay: 0.15 }}
            className="mt-1 flex items-center gap-3 pt-3 text-[15px] font-semibold text-foreground shadow-[inset_0_1px_0_var(--border)]"
          >
            <span className="size-5 shrink-0" />
            {doneLabel}
          </motion.li>
        )}
      </ol>
    </div>
  );
}
