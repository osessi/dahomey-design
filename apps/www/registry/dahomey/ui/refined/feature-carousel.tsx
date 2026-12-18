"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { FOCUS, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type CarouselFeature = { id: string; title: string; description: string; media: React.ReactNode; meta?: string };

/**
 * A feature tour: a list of features beside one large view. The chosen feature's description
 * opens under its title and a hairline under it fills while it plays; at the end, the next one
 * comes. It pauses under the pointer, on keyboard focus, off screen, in a hidden tab, and with
 * its own pause button. Tabs pattern: arrows, Home and End move between features.
 */
export function FeatureCarousel({
  features,
  duration = 6000,
  autoPlay = true,
  label = "Fonctionnalités",
  pauseLabel = "Mettre en pause",
  playLabel = "Lire",
  className,
}: {
  features: CarouselFeature[];
  /** Time per feature, in ms. */
  duration?: number;
  autoPlay?: boolean;
  label?: string;
  pauseLabel?: string;
  playLabel?: string;
  className?: string;
}) {
  const ids = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onScreen = useOnScreen(root, 0.3);
  const reduced = useReducedMotionPref();
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(autoPlay);
  const [held, setHeld] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const progressRef = React.useRef(0);
  const running = playing && !held && onScreen && !reduced && features.length > 1;

  // A clock that fills the current feature's line, then moves on.
  React.useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = document.visibilityState === "visible" ? now - last : 0;
      last = now;
      progressRef.current += dt / duration;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        setIndex((i) => (i + 1) % features.length);
      }
      setProgress(progressRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, duration, features.length]);

  const select = (i: number) => {
    setIndex(i);
    progressRef.current = 0;
    setProgress(0);
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = features.length;
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };
  const current = features[index];

  return (
    <div
      ref={root}
      className={cn("@container text-foreground", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
    >
      <div className="grid gap-4 @[44rem]:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @[44rem]:gap-6">
        <div className="grid content-start gap-3">
          <div role="tablist" aria-label={label} aria-orientation="vertical" className="grid gap-px">
            {features.map((f, i) => {
              const on = i === index;
              return (
                <button
                  key={f.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  id={`${ids}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${ids}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn("group/tab relative grid gap-1 rounded-lg px-3 pt-3 pb-3.5 text-left transition-colors duration-200 motion-reduce:transition-none", on ? "bg-[var(--surface-1,var(--card))]" : "hover:bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]", FOCUS)}
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className={cn("font-mono text-[11px] tabular-nums", on ? "text-primary" : "text-[var(--faint,var(--muted-foreground))]")}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("text-[15px] font-semibold tracking-[-0.015em]", on ? "text-foreground" : "text-muted-foreground group-hover/tab:text-foreground")}>{f.title}</span>
                    {f.meta ? <span className="ml-auto font-mono text-[10.5px] text-muted-foreground uppercase">{f.meta}</span> : null}
                  </span>
                  <span className={cn("grid pl-[30px] transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <span className="overflow-hidden text-[13.5px] leading-relaxed text-muted-foreground">{f.description}</span>
                  </span>
                  {/* The line that fills while the feature plays. */}
                  <span aria-hidden="true" className={cn("absolute inset-x-3 bottom-1.5 h-px bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]", !on && "opacity-0")}>
                    <span className="block h-full origin-left bg-primary" style={{ transform: `scaleX(${on ? progress : 0})` }} />
                  </span>
                </button>
              );
            })}
          </div>
          {autoPlay && !reduced && features.length > 1 ? (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
              className={cn("inline-flex h-7 w-fit items-center gap-2 rounded-md px-2 font-mono text-[11px] tracking-[0.04em] text-muted-foreground uppercase hover:text-foreground", FOCUS)}
            >
              {playing ? (
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                  <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                  <path d="M5 3l8 5-8 5z" fill="currentColor" />
                </svg>
              )}
              {playing ? pauseLabel : playLabel}
            </button>
          ) : null}
        </div>

        <div id={`${ids}-panel`} role="tabpanel" aria-labelledby={`${ids}-tab-${index}`} className="relative grid min-h-[260px] overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] @[44rem]:min-h-[380px]">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={current.id}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: reduced ? 0.15 : 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              className="grid size-full min-h-[inherit] place-items-stretch"
            >
              {current.media}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
