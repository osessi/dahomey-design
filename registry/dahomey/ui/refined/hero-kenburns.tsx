"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { kenBurns } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Mark, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type KenBurnsSlide = { src: string; alt: string; /** Where or what, under the counter: « Ganvié, lac Nokoué ». */ caption?: string; credit?: string };

const TEXT = {
  fr: { prev: "Photo précédente", next: "Photo suivante", pause: "Mettre le diaporama en pause", play: "Relancer le diaporama", slides: "Photos", slide: (i: number, n: number) => `${i} sur ${n}` },
  en: { prev: "Previous photo", next: "Next photo", pause: "Pause the slideshow", play: "Play the slideshow", slides: "Photos", slide: (i: number, n: number) => `${i} of ${n}` },
};

/**
 * A hero over a slideshow of photographs: each photo zooms and drifts slowly while it shows
 * (never the same way twice in a row), then fades into the next. The words sit on a solid plate
 * in a corner, so they stay readable on any photo without a veil; the plate holds the counter,
 * the caption, the controls and a row of key figures. The headline rises in once. Pauses off
 * screen, in a hidden tab and on its button; under prefers-reduced-motion the photos only fade,
 * by hand.
 */
export function HeroKenBurns({
  slides,
  eyebrow,
  title,
  description,
  actions,
  stats,
  interval = 7000,
  locale = "fr",
  className,
}: {
  slides: KenBurnsSlide[];
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Links or buttons of yours, under the description. */
  actions?: React.ReactNode;
  /** Key figures in the plate: { value: "12", label: "villages" }. */
  stats?: { value: string; label: string }[];
  /** Time per photo, in ms. */
  interval?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const root = React.useRef<HTMLElement>(null);
  const onScreen = useOnScreen(root, 0.2);
  const reduced = useReducedMotionPref();
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  // The first photo starts its zoom one frame after mounting, so the move is seen.
  const [started, setStarted] = React.useState(false);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const n = slides.length;
  const running = playing && onScreen && !reduced && n > 1;

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % n);
    }, interval);
    return () => window.clearInterval(id);
  }, [running, interval, n, index]);

  const go = (d: number) => setIndex((i) => (i + d + n) % n);
  const slide = slides[index];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={typeof title === "string" ? title : t.slides}
      className={cn("@container relative isolate min-h-[560px] overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))] text-foreground", className)}
    >
      {/* The photographs, stacked; only the current one is shown and read. */}
      <div className="absolute inset-0 -z-10">
        {slides.map((s, i) => {
          const on = i === index;
          const move = kenBurns(i);
          return (
            <div
              key={s.src}
              role="group"
              aria-roledescription="slide"
              aria-label={t.slide(i + 1, n)}
              aria-hidden={!on}
              className={cn("absolute inset-0 transition-opacity ease-out motion-reduce:duration-300", on ? "opacity-100" : "opacity-0")}
              style={{ transitionDuration: "1400ms" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.src}
                alt={s.alt}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className="size-full object-cover will-change-transform"
                style={
                  reduced
                    ? undefined
                    : {
                        transformOrigin: move.origin,
                        transform: on && started ? `scale(${move.scale}) translate(${move.x}%, ${move.y}%)` : "scale(1) translate(0, 0)",
                        transition: on ? `transform ${interval + 1600}ms linear` : "transform 0ms linear 1400ms",
                      }
                }
              />
            </div>
          );
        })}
      </div>

      <div className="flex min-h-[inherit] items-end p-3 @[40rem]:p-6">
        <div className="relative grid w-full max-w-[34rem] gap-5 rounded-xl bg-background p-5 @[40rem]:p-7">
          <div className="grid gap-3 motion-safe:animate-[dh-kb-rise_700ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
            {eyebrow ? (
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                <Mark size={6} />
                {eyebrow}
              </p>
            ) : null}
            <h2 className="text-[clamp(1.9rem,5.4cqi,3.1rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">{title}</h2>
            {description ? <div className="text-[15.5px] leading-relaxed text-pretty text-muted-foreground">{description}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2 motion-safe:animate-[dh-kb-rise_700ms_cubic-bezier(0.2,0.8,0.2,1)_120ms_both]">{actions}</div> : null}
          {stats?.length ? (
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] motion-safe:animate-[dh-kb-rise_700ms_cubic-bezier(0.2,0.8,0.2,1)_220ms_both]">
              {stats.slice(0, 3).map((s) => (
                <div key={s.label} className="grid gap-0.5 bg-background px-3 py-2.5">
                  <dt className="order-2 text-[12px] text-muted-foreground">{s.label}</dt>
                  <dd className="order-1 text-[20px] font-semibold tracking-[-0.03em] tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {/* The control line: counter and caption, progress ticks, controls. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-4">
            <p className="w-full min-w-0 font-mono text-[11px] tracking-[0.04em] text-muted-foreground @[30rem]:w-auto @[30rem]:flex-1" aria-live={running ? "off" : "polite"}>
              <span className="text-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <span className="tabular-nums"> / {String(n).padStart(2, "0")}</span>
              {slide.caption ? <span className="ml-2 normal-case">{slide.caption}</span> : null}
              {slide.credit ? <span className="ml-2 text-[var(--faint,var(--muted-foreground))]">© {slide.credit}</span> : null}
            </p>
            <div className="mr-auto flex items-center gap-1 @[30rem]:mr-0" aria-hidden="true">
              {slides.map((s, i) => (
                <span key={s.src} className={cn("h-[3px] rounded-full transition-all duration-500 motion-reduce:transition-none", i === index ? "w-5 bg-primary" : "w-2 bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]")} />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <IconButton label={t.prev} onClick={() => go(-1)}>
                <path d="M10 3.5L5.5 8l4.5 4.5" />
              </IconButton>
              {!reduced && n > 1 ? (
                <IconButton label={playing ? t.pause : t.play} onClick={() => setPlaying((p) => !p)}>
                  {playing ? <path d="M5.5 4v8M10.5 4v8" /> : <path d="M5.5 3.5l7 4.5-7 4.5z" fill="currentColor" />}
                </IconButton>
              ) : null}
              <IconButton label={t.next} onClick={() => go(1)}>
                <path d="M6 3.5L10.5 8 6 12.5" />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes dh-kb-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn("grid size-8 place-items-center rounded-md bg-[var(--surface-2,var(--muted))] text-muted-foreground transition-colors hover:text-foreground", FOCUS)}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}
