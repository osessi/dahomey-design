"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { wrapIndex } from "@/components/dahomey/refined/refined-core";
import { CornerTicks, FOCUS, Initials, Rosette, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type LiveEntry = {
  /** The short day on the leaf: « MAR. », « 14 DÉC. ». */
  day: string;
  /** The time on the leaf: « 10:30 ». */
  time: string;
  title: string;
  /** The line with the rosette: « Réservé par ton agent ». */
  status: string;
  person: string;
  role?: string;
};

const TEXT = {
  fr: { pause: "Mettre en pause", play: "Reprendre", of: "sur" },
  en: { pause: "Pause", play: "Resume", of: "of" },
};

/**
 * A small live card for a hero: a live dot and its label, a tag, then one entry at a time (a
 * calendar leaf with day and time, a title, a confirmed status, a person). Every `interval` ms
 * it turns to the next entry, its lines arriving one by one, while a segmented bar fills. Pauses
 * under the pointer, on focus, off screen and with its own pause button; under
 * prefers-reduced-motion it shows the first entry, still. The current entry is in the text for screen readers; it is not announced at each turn.
 */
export function LiveCard({
  label,
  tag,
  entries,
  interval = 6000,
  locale = "fr",
  className,
}: {
  /** « Prochain rendez-vous ». */
  label: string;
  /** A small tag on the right: « Démo », « En direct ». */
  tag?: string;
  entries: LiveEntry[];
  interval?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.3);
  const reduced = useReducedMotionPref();
  const [at, setAt] = React.useState(0);
  const [hover, setHover] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const running = onScreen && !reduced && !hover && !paused && entries.length > 1;

  // The bar is driven by time, so a pause holds it where it is.
  const [progress, setProgress] = React.useState(0);
  const progressRef = React.useRef(0);
  React.useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = document.visibilityState === "visible" ? now - last : 0;
      last = now;
      let next = progressRef.current + dt / interval;
      if (next >= 1) {
        next = 0;
        setAt((a) => wrapIndex(a + 1, entries.length));
      }
      progressRef.current = next;
      setProgress(next);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, interval, entries.length]);

  const entry = entries[reduced ? 0 : at];
  if (!entry) return null;

  return (
    <div
      ref={ref}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHover(false)}
      className={cn("relative w-[284px] max-w-full bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_18px_40px_-24px_rgb(0_0_0/0.55),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]", className)}
    >
      <CornerTicks size={6} inset={-4} />
      <div className="flex items-center gap-2 px-3.5 pt-3">
        <span className="relative grid size-2 place-items-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--brand-3)_45%,transparent)] motion-safe:animate-ping" />
          <span className="size-1.5 rounded-full bg-[var(--brand-3)]" />
        </span>
        <span className="truncate font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
        {tag ? <span className="ml-auto rounded-[3px] px-1 font-mono text-[9px] leading-[14px] tracking-[0.14em] text-muted-foreground uppercase shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)]">{tag}</span> : null}
        {entries.length > 1 && !reduced ? (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.play : t.pause}
            aria-pressed={paused}
            className={cn("grid size-5 place-items-center rounded-[4px] text-muted-foreground hover:text-foreground", !tag && "ml-auto", FOCUS)}
          >
            <svg viewBox="0 0 12 12" aria-hidden="true" className="size-2.5">
              {paused ? <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" /> : <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
            </svg>
          </button>
        ) : null}
      </div>

      <div className="relative mx-3.5 mt-3 min-h-[92px] border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-3">
        <p className="sr-only">
          {entry.day} {entry.time}, {entry.title}. {entry.status}. {entry.person}
          {entry.role ? `, ${entry.role}` : ""}.
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} aria-hidden="true" className="flex gap-3" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <div className="grid w-[52px] shrink-0 self-start overflow-hidden rounded-[4px] text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)]">
              <span className="bg-primary py-[3px] font-mono text-[9px] leading-none font-semibold tracking-[0.12em] text-primary-foreground uppercase">{entry.day}</span>
              <span className="py-2 font-mono text-[13.5px] leading-none font-semibold tabular-nums">{entry.time}</span>
            </div>
            <div className="min-w-0 flex-1">
              {[
                <p key="t" className="truncate text-[14px] leading-tight font-semibold tracking-[-0.01em]">
                  {entry.title}
                </p>,
                <p key="s" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] leading-tight text-muted-foreground">
                  <Rosette size={12} />
                  <span className="truncate">{entry.status}</span>
                </p>,
                <div key="p" className="mt-2.5 flex items-center gap-2">
                  <Initials name={entry.person} size={22} />
                  <p className="min-w-0 text-[11.5px] leading-[1.2]">
                    <span className="block truncate">{entry.person}</span>
                    {entry.role ? <span className="block truncate text-[10.5px] text-muted-foreground">{entry.role}</span> : null}
                  </p>
                </div>,
              ].map((line, i) => (
                <motion.div
                  key={i}
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.08 + i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {line}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1 px-3.5 pt-3 pb-3.5" aria-hidden="true">
        {entries.map((e, i) => (
          <span key={e.title + i} className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
            <span
              className="absolute inset-y-0 left-0 bg-primary"
              style={{ width: `${(reduced ? (i === 0 ? 1 : 0) : i < at ? 1 : i === at ? progress : 0) * 100}%`, opacity: i < at ? 0.6 : 1 }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
