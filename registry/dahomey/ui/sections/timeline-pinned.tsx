"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/components/dahomey/sections/section-ui";

/**
 * Steps as notes pinned along a dashed thread. When the timeline comes into view the thread
 * draws itself from the first step to the last, and each note drops onto its pin as the thread
 * reaches it, settling at a slight tilt. Wide, the notes alternate above and below a horizontal
 * thread; narrow, they hang to the right of a vertical one. An ordered list for assistive
 * technology; under prefers-reduced-motion everything is in place at once.
 */

export type PinnedStep = { title: string; body: string; /** « Semaine 1 », « J+3 »… */ when?: string };

const DRAW_MS = 1400;

function Pin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 22" aria-hidden="true" className={cn("h-[22px] w-4 shrink-0", className)}>
      <circle cx="8" cy="6" r="5.25" fill="var(--primary)" />
      <circle cx="6.4" cy="4.6" r="1.4" fill="var(--primary-foreground)" opacity=".55" />
      <path d="M8 11v10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function TimelinePinned({ steps, label = "Étapes", className }: { steps: PinnedStep[]; label?: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const reduced = useReducedMotionPref();
  const on = seen || reduced;

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const n = steps.length;
  const delay = (i: number) => `${Math.round(((i + 0.5) / n) * DRAW_MS)}ms`;
  const tilt = (i: number) => `${i % 2 === 0 ? -1.6 : 1.3}deg`;

  return (
    <div ref={root} data-on={on ? "" : undefined} className={cn("dh-tp @container w-full", className)} data-testid="timeline-pinned">
      {/* Wide: one row, notes alternating above and below the thread. */}
      <div className="relative hidden @3xl:block">
        <div aria-hidden="true" className="dh-tp-thread absolute top-1/2 right-0 left-0 h-0 border-t-2 border-dashed border-[color-mix(in_srgb,var(--foreground)_28%,transparent)]" />
        <ol aria-label={label} className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: "auto 44px auto" }}>
          {steps.map((s, i) => {
            const up = i % 2 === 0;
            return (
              <li key={s.title} className="contents">
                <div className={cn("flex px-1.5", up ? "row-start-1 items-end" : "row-start-3 items-start")} style={{ gridColumn: i + 1 }}>
                  <Note step={s} index={i} style={{ "--d": delay(i), "--r": tilt(i) } as CSSProperties} className={up ? "origin-bottom" : "origin-top"} />
                </div>
                <div className="relative row-start-2 flex items-center justify-center" style={{ gridColumn: i + 1 }}>
                  <span className={cn("dh-tp-stem absolute left-1/2 w-0 -translate-x-1/2 border-l-2 border-dashed border-[color-mix(in_srgb,var(--foreground)_28%,transparent)]", up ? "top-0 h-1/2" : "bottom-0 h-1/2")} style={{ "--d": delay(i) } as CSSProperties} />
                  <span className="dh-tp-dot relative z-10 size-3 rounded-full bg-primary ring-4 ring-background" style={{ "--d": delay(i) } as CSSProperties} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Narrow: a vertical thread, notes to its right. */}
      <ol aria-label={label} className="relative grid gap-6 pl-8 @3xl:hidden">
        <span aria-hidden="true" className="dh-tp-vthread absolute top-2 bottom-2 left-[9px] w-0 border-l-2 border-dashed border-[color-mix(in_srgb,var(--foreground)_28%,transparent)]" />
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <span aria-hidden="true" className="dh-tp-dot absolute top-5 -left-[29px] size-3 rounded-full bg-primary ring-4 ring-background" style={{ "--d": delay(i) } as CSSProperties} />
            <Note step={s} index={i} pin="start" style={{ "--d": delay(i), "--r": `calc(${tilt(i)} * 0.3)` } as CSSProperties} className="origin-left" />
          </li>
        ))}
      </ol>

      <style>{`
.dh-tp .dh-tp-thread{clip-path:inset(0 100% 0 0);transition:clip-path ${DRAW_MS}ms cubic-bezier(.45,0,.2,1)}
.dh-tp .dh-tp-vthread{clip-path:inset(0 0 100% 0);transition:clip-path ${DRAW_MS}ms cubic-bezier(.45,0,.2,1)}
.dh-tp[data-on] .dh-tp-thread,.dh-tp[data-on] .dh-tp-vthread{clip-path:inset(0 0 0 0)}
.dh-tp .dh-tp-dot{transform:scale(0);transition:transform .35s cubic-bezier(.2,1.5,.4,1) var(--d)}
.dh-tp[data-on] .dh-tp-dot{transform:scale(1)}
.dh-tp .dh-tp-stem{opacity:0;transition:opacity .3s ease var(--d)}
.dh-tp[data-on] .dh-tp-stem{opacity:1}
.dh-tp .dh-tp-note{opacity:0;transform:translateY(-14px) rotate(calc(var(--r) * 4));transition:opacity .35s ease calc(var(--d) + 80ms),transform .6s cubic-bezier(.2,1.35,.35,1) calc(var(--d) + 80ms)}
.dh-tp[data-on] .dh-tp-note{opacity:1;transform:rotate(var(--r))}
.dh-tp .dh-tp-note:hover{transform:rotate(0deg) translateY(-2px);transition-delay:0s}
@media (prefers-reduced-motion:reduce){.dh-tp *{transition:none!important}}
`}</style>
    </div>
  );
}

function Note({ step, index, style, className, pin = "center" }: { step: PinnedStep; index: number; style: CSSProperties; className?: string; pin?: "center" | "start" }) {
  return (
    <article style={style} className={cn("dh-tp-note relative w-full rounded-xl bg-[var(--surface-1,var(--card))] px-4 pt-5 pb-4 shadow-[0_14px_30px_-22px_rgb(13_14_11/0.7)]", className)}>
      <Pin className={cn("absolute -top-[11px] text-foreground", pin === "center" ? "left-1/2 -translate-x-1/2" : "left-5")} />
      <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span>{String(index + 1).padStart(2, "0")}</span>
        {step.when ? <span className="truncate">{step.when}</span> : null}
      </div>
      <h3 className="mt-1.5 text-[15px] leading-snug font-semibold tracking-[-0.01em]">{step.title}</h3>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
    </article>
  );
}
