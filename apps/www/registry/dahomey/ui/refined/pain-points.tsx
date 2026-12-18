"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { FOCUS, Mark, Rosette, useOnScreen, useReducedMotionPref, useStepper } from "@/components/dahomey/refined/refined-ui";

export type PainPoint = { pain: string; /** What takes care of it: a module, a feature. */ coveredBy: string; icon?: React.ReactNode };

/**
 * A « say goodbye to… » section: the heading names one chore at a time and strikes it through
 * with a drawn line; below, a ruled grid lists every chore with what covers it. The heading
 * turns on its own while on screen; hovering or focusing a cell shows that chore and holds the
 * turn. Screen readers read the list, not the turning line.
 */
export function PainPoints({
  eyebrow,
  lead = "Dites adieu à",
  items,
  description,
  coveredLabel = "Couvert par",
  interval = 2800,
  className,
}: {
  eyebrow?: string;
  /** The words before the turning chore. */
  lead?: string;
  items: PainPoint[];
  description?: React.ReactNode;
  coveredLabel?: string;
  /** Time on each chore, in ms. */
  interval?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotionPref();
  const [held, setHeld] = React.useState<number | null>(null);
  const [step] = useStepper(interval, onScreen && !reduced && held === null);
  const active = held ?? wrapIndex(step, items.length);
  const current = items[active];
  const id = React.useId();

  return (
    <section ref={ref} aria-labelledby={`${id}-title`} className={cn("@container w-full", className)}>
      <div className="mx-auto max-w-[1080px] text-center">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
            <Mark size={5} />
            {eyebrow}
          </p>
        ) : null}
        <h2 id={`${id}-title`} className="mt-4 text-[clamp(32px,6.4cqi,64px)] leading-[1.02] font-semibold tracking-[-0.04em]">
          {lead}
          <span className="sr-only"> : {items.map((i) => i.pain).join(", ")}</span>
        </h2>
        <div aria-hidden="true" className="relative mt-2 h-[clamp(44px,8cqi,80px)] overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={active}
              initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
              className="absolute inset-0 flex items-center justify-center px-2"
            >
              <span className="relative inline-block text-[clamp(26px,5.4cqi,56px)] leading-none font-semibold tracking-[-0.04em] text-muted-foreground">
                {current?.pain}
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="pointer-events-none absolute top-1/2 left-[-2%] h-[0.32em] w-[104%] -translate-y-[40%] overflow-visible">
                  <motion.path
                    d="M3 14 C 50 10.5 90 14.5 140 11.5 C 190 8.5 236 13 297 9.5"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={5}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.55, delay: reduced ? 0 : 0.45, ease: [0.65, 0, 0.35, 1] }}
                  />
                </svg>
              </span>
            </motion.span>
          </AnimatePresence>
        </div>
        {description ? <p className="mx-auto mt-6 max-w-[560px] text-[16px] leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>

      <ul
        className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-px @xl:grid-cols-2 @4xl:grid-cols-3"
        onPointerLeave={() => setHeld(null)}
      >
        {items.map((item, i) => {
          const on = i === active;
          return (
            <li
              key={item.pain}
              tabIndex={0}
              onPointerEnter={() => setHeld(i)}
              onFocus={() => setHeld(i)}
              onBlur={() => setHeld(null)}
              data-active={on ? "" : undefined}
              className={cn(
                "group/cell relative flex min-h-[132px] flex-col justify-between gap-6 bg-[var(--surface-1,var(--card))] p-5 text-left transition-colors duration-300 data-[active]:bg-[var(--surface-2,var(--accent))] motion-reduce:transition-none",
                FOCUS,
                "focus-visible:ring-inset focus-visible:ring-offset-0",
              )}
            >
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="pt-0.5 font-mono text-[10.5px] text-[var(--faint,var(--muted-foreground))] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="relative text-[15.5px] leading-snug font-medium tracking-[-0.01em]">
                  <span className={cn("transition-colors duration-300", on ? "text-muted-foreground" : "text-foreground")}>{item.pain}</span>
                  {/* A plain strike for the cell: draws from the left when the cell is current. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-[0.62em] left-0 h-[1.5px] w-full origin-left bg-primary transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
                      on ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </p>
              </div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pl-[30px] text-[12.5px] text-muted-foreground">
                <span className="font-mono text-[10.5px] tracking-[0.06em] whitespace-nowrap uppercase">{coveredLabel}</span>
                <span
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-md py-1 pr-2 pl-1.5 text-[12.5px] font-medium text-foreground transition-colors duration-300"
                  style={{ backgroundColor: on ? "color-mix(in oklab, var(--primary) 14%, transparent)" : "color-mix(in srgb, var(--foreground) 6%, transparent)" }}
                >
                  {item.icon ? <span aria-hidden="true" className="grid size-3.5 place-items-center text-primary [&_svg]:size-3.5">{item.icon}</span> : <Rosette size={14} />}
                  <span>{item.coveredBy}</span>
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
