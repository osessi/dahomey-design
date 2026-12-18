"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { ArrowRight, CornerTicks, FOCUS, Mark, useOnScreen, useReducedMotionPref, useStepper } from "@/components/dahomey/refined/refined-ui";

/**
 * The closing call to action: an eyebrow, a large title, one sentence, a primary action and a
 * quiet link, framed by a hairline with corner ticks. Under them, the path every customer walks
 * lights up one stage after the other along a ruled track, a counter keeping time (03 / 06).
 * Paused off screen and in a hidden tab; under prefers-reduced-motion every stage shows, still.
 */
export function CtaStages({
  eyebrow,
  title,
  description,
  action,
  secondary,
  stages,
  stagesLabel = "Le parcours",
  interval = 1300,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** The path, three to seven short words. */
  stages: string[];
  stagesLabel?: string;
  interval?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotionPref();
  const [step] = useStepper(interval, onScreen && !reduced);
  const lit = reduced ? stages.length - 1 : wrapIndex(step, stages.length);
  const id = React.useId();
  const pct = stages.length > 1 ? (lit / (stages.length - 1)) * 100 : 100;
  // The dots sit in the middle of equal columns: the track runs from the first centre to the last.
  const edge = 50 / Math.max(1, stages.length);

  return (
    <section ref={ref} aria-labelledby={`${id}-title`} className={cn("@container relative w-full", className)}>
      <div className="relative bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        <CornerTicks size={10} inset={-5} />
        {/* Control lines: a ruled margin on both sides, like a drawing sheet. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-6 hidden w-px bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] @3xl:block" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-6 hidden w-px bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] @3xl:block" />

        <div className="relative mx-auto flex max-w-[860px] flex-col items-center px-6 py-16 text-center @3xl:py-24">
          {eyebrow ? (
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
              <Mark size={5} />
              {eyebrow}
            </p>
          ) : null}
          <h2 id={`${id}-title`} className="mt-5 text-[clamp(34px,7cqi,72px)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
            {title}
          </h2>
          {description ? <p className="mt-5 max-w-[540px] text-[16px] leading-relaxed text-muted-foreground @3xl:text-[18px]">{description}</p> : null}
          <div className="mt-9 flex flex-col items-center gap-4 @md:flex-row @md:gap-6">
            <a
              href={action.href}
              className={cn(
                "group/cta inline-flex h-12 items-center gap-2.5 rounded-md bg-primary px-6 text-[14px] font-medium tracking-[0.02em] text-primary-foreground no-underline transition-[background-color,scale] duration-200 hover:bg-[color-mix(in_oklab,var(--primary),black_10%)] active:scale-[0.98] motion-reduce:transition-none",
                FOCUS,
              )}
            >
              {action.label}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none" />
            </a>
            {secondary ? (
              <a href={secondary.href} className={cn("group/sec relative rounded-sm text-[14px] font-medium text-foreground no-underline", FOCUS)}>
                {secondary.label}
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-1 h-px origin-left bg-current opacity-40 transition-[scale,opacity] duration-300 group-hover/sec:opacity-100 motion-reduce:transition-none" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] px-6 py-6 @3xl:px-12">
          <div className="mb-4 flex items-center justify-between font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
            <span>{stagesLabel}</span>
            <span aria-hidden="true" className="tabular-nums">
              <span className="text-foreground">{String(lit + 1).padStart(2, "0")}</span> / {String(stages.length).padStart(2, "0")}
            </span>
          </div>
          <div className="relative">
            {/* The track, and its filled part up to the lit stage. */}
            <span aria-hidden="true" className="absolute top-[13px] hidden h-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] @xl:block" style={{ left: `${edge}%`, right: `${edge}%` }} />
            <span
              aria-hidden="true"
              className="absolute top-[13px] hidden h-px bg-primary transition-[width] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none @xl:block"
              style={{ left: `${edge}%`, width: `${(pct / 100) * (100 - 2 * edge)}%` }}
            />
            <ol aria-label={stagesLabel} className="relative grid grid-cols-2 gap-x-3 gap-y-4 @md:grid-cols-3 @xl:flex @xl:justify-between">
              {stages.map((stage, i) => {
                const on = i === lit;
                const past = i < lit;
                return (
                  <li key={stage} className="flex flex-col items-start gap-2 @xl:w-0 @xl:flex-1 @xl:items-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative grid size-[27px] place-items-center rounded-full font-mono text-[10px] tabular-nums transition-colors duration-500 motion-reduce:transition-none",
                        on ? "bg-primary text-primary-foreground" : past ? "bg-[color-mix(in_oklab,var(--primary)_18%,var(--surface-1,var(--card)))] text-foreground" : "bg-[var(--surface-2,var(--accent))] text-muted-foreground",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={cn("text-[13px] font-medium transition-colors duration-500 motion-reduce:transition-none", on ? "text-foreground" : "text-muted-foreground")}>{stage}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
