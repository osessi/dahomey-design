"use client";

/**
 * Featured Categories Banner, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface FeaturedPanel {
  id: string;
  name: string;
  headline: string;
  tagline: string;
  image: string;
  from: number;
  count: number;
  href?: string;
  /** object-position for the photo, e.g. "60% 50%". */
  focus?: string;
}

export interface FeaturedCategoriesBannerProps {
  kicker?: string;
  title?: string;
  panels?: FeaturedPanel[];
  /** Milliseconds per panel. Set to 0 to turn autoplay off. */
  interval?: number;
  currency?: string;
  onShop?: (panel: FeaturedPanel) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
// Panels are photo tiles: #F1F1F1 with dark ink in both themes.
const TILE = { bg: "var(--surface-2)", ink: "var(--foreground)", soft: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 12%, transparent)", accent: "var(--brand-3)" };

const PANELS: FeaturedPanel[] = [
  { id: "audio", name: "Audio", headline: "Hear the detail.", tagline: "Earbuds and headphones tuned flat, with cases that close with a click.", image: "/demo-media/produits/headphones.webp", from: 129, count: 12, focus: "55% 50%" },
  { id: "watches", name: "Watches", headline: "Time, quietly.", tagline: "Matte cases, no logos on the dial, straps that soften with wear.", image: "/demo-media/produits/watch.webp", from: 79, count: 8, focus: "50% 50%" },
  { id: "desk", name: "Desk", headline: "Raise your setup.", tagline: "Aluminium stands, dot-grid notebooks and lamps that stay out of the way.", image: "/demo-media/produits/laptop.webp", from: 24, count: 21, focus: "50% 55%" },
  { id: "running", name: "Running", headline: "Miles feel shorter.", tagline: "Light trainers with a rocker sole for easy days and long ones.", image: "/demo-media/produits/stool.webp", from: 99, count: 6, focus: "45% 50%" },
];

export function FeaturedCategoriesBanner({ kicker = "Featured", title = "This season’s edit", panels = PANELS, interval = 5000, currency = "$", onShop, theme: themeProp, className }: FeaturedCategoriesBannerProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [active, setActive] = React.useState(0);
  const [hovering, setHovering] = React.useState(false);
  const [focusWithin, setFocusWithin] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [cycle, setCycle] = React.useState(0);
  const hoverTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => void (hoverTimer.current && clearTimeout(hoverTimer.current)), []);

  const autoplay = interval > 0 && !reduce && !stopped;
  const paused = hovering || focusWithin;
  const go = (i: number) => {
    setActive((i + panels.length) % panels.length);
    setCycle((c) => c + 1);
  };
  // A short delay so sweeping the mouse across the row doesn't open every panel on the way.
  const hoverOpen = (i: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      if (i !== active) go(i);
    }, 140);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <section className={cn("@container w-full py-12", className)} style={{ background: p.bg, color: p.title }}>
      <style>{`@keyframes fcb-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }`}</style>
      <div className="mx-auto max-w-6xl px-4 @[640px]:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[12px] font-semibold tracking-[0.14em] uppercase" style={{ color: p.muted }}>
              {kicker}
            </p>
            <h2 className="m-0 mt-1.5 text-[28px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[34px]">{title}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-[13px] tabular-nums" style={{ color: p.body }} aria-hidden="true">
              <span style={{ color: p.title }}>{pad(active)}</span> / {pad(panels.length - 1)}
            </span>
            {interval > 0 && !reduce && (
              <button type="button" onClick={() => setStopped((s) => !s)} aria-label={stopped ? "Play slideshow" : "Pause slideshow"} aria-pressed={stopped} className={cn("grid h-9 w-9 cursor-pointer place-items-center rounded-full border bg-transparent", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                {stopped ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>

        <div
          className="mt-7 flex h-[640px] flex-col gap-2 @[760px]:h-[520px] @[760px]:flex-row @[760px]:gap-3"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => {
            setHovering(false);
            if (hoverTimer.current) clearTimeout(hoverTimer.current);
          }}
          onFocus={() => setFocusWithin(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusWithin(false);
          }}
        >
          {panels.map((x, i) => {
            const on = i === active;
            return (
              <motion.div
                key={x.id}
                className="relative min-h-[64px] min-w-0 overflow-hidden rounded-xl @[760px]:min-h-0 @[760px]:min-w-[76px]"
                style={{ background: TILE.bg, color: TILE.ink }}
                initial={false}
                animate={{ flexGrow: on ? 5 : 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 26 }}
                onMouseEnter={() => hoverOpen(i)}
              >
                <motion.img src={x.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: x.focus ?? "50% 50%" }} initial={false} animate={{ scale: on ? 0.84 : 1.35, x: on ? "9%" : "0%", y: on ? "8%" : "0%", opacity: on ? 1 : 0.55, filter: on ? "grayscale(0)" : "grayscale(1)" }} transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }} />

                {/* Paper-coloured wash behind the copy so the headline never sits on the product */}
                <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(180deg, ${TILE.bg} 0%, color-mix(in srgb, ${TILE.bg} 90.2%, transparent) 22%, color-mix(in srgb, ${TILE.bg} 0%, transparent) 52%, color-mix(in srgb, ${TILE.bg} 0%, transparent) 78%, color-mix(in srgb, ${TILE.bg} 80%, transparent) 100%)` }} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.5 }} />

                {/* Closed rows on narrow screens: a side wash so the label stays readable */}
                {!on && <span aria-hidden="true" className="pointer-events-none absolute inset-0 @[760px]:hidden" style={{ background: `linear-gradient(90deg, ${TILE.bg} 0%, color-mix(in srgb, ${TILE.bg} 85.1%, transparent) 38%, color-mix(in srgb, ${TILE.bg} 0%, transparent) 75%)` }} />}

                {/* Header button: opens the panel */}
                <h3 className="m-0">
                  <button
                    type="button"
                    id={`${uid}-h-${x.id}`}
                    aria-expanded={on}
                    aria-controls={`${uid}-p-${x.id}`}
                    onClick={() => go(i)}
                    className={cn("absolute inset-0 z-10 flex cursor-pointer items-center justify-between border-0 bg-transparent px-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset @[760px]:items-end @[760px]:justify-center @[760px]:px-0 @[760px]:pb-6", on && "pointer-events-none")}
                    style={{ color: TILE.ink, ["--tw-ring-color" as string]: TILE.ink }}
                    tabIndex={on ? -1 : 0}
                  >
                    <AnimatePresence initial={false}>
                      {!on && (
                        <motion.span key="label" className="flex items-center gap-3 @[760px]:flex-col-reverse @[760px]:gap-4" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
                          <span className="font-mono text-[12px]" style={{ color: TILE.soft }}>
                            {pad(i)}
                          </span>
                          <span className="text-[17px] font-semibold tracking-[-0.01em] @[760px]:[writing-mode:vertical-rl] @[760px]:rotate-180">{x.name}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {!on && (
                      <span className="@[760px]:hidden" aria-hidden="true" style={{ color: TILE.soft }}>
                        +
                      </span>
                    )}
                  </button>
                </h3>

                {/* Open content */}
                <div id={`${uid}-p-${x.id}`} role="region" aria-labelledby={`${uid}-h-${x.id}`} hidden={!on} className="absolute inset-0 z-20">
                  <AnimatePresence>
                    {on && (
                      <motion.div key="body" className="flex h-full flex-col justify-between p-5 @[640px]:p-7 @[760px]:min-w-[440px]" initial={reduce ? false : "hide"} animate="show" exit="hide" variants={{ hide: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } } }}>
                        <div className="max-w-[340px]">
                          <motion.p variants={{ hide: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="m-0 flex items-center gap-2 font-mono text-[12px]" style={{ color: TILE.soft }}>
                            <span>{pad(i)}</span>
                            <span className="h-px w-6" style={{ background: TILE.soft }} />
                            <span className="tracking-[0.12em] uppercase">{x.name}</span>
                          </motion.p>
                          <motion.p variants={{ hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }} className="m-0 mt-3 text-[30px] leading-[1.02] font-semibold tracking-[-0.03em] @[640px]:text-[44px]">
                            {x.headline}
                          </motion.p>
                          <motion.p variants={{ hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }} className="m-0 mt-3 hidden text-[14.5px] leading-relaxed @[480px]:block" style={{ color: TILE.soft }}>
                            {x.tagline}
                          </motion.p>
                        </div>
                        <motion.div variants={{ hide: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="flex flex-wrap items-end justify-between gap-3">
                          <p className="m-0 text-[13px]" style={{ color: TILE.soft }}>
                            {x.count} products · from{" "}
                            <span className="font-semibold tabular-nums" style={{ color: TILE.ink }}>
                              {currency}
                              {x.from}
                            </span>
                          </p>
                          <a
                            href={x.href ?? "#"}
                            onClick={(e) => {
                              if (!x.href) e.preventDefault();
                              onShop?.(x);
                            }}
                            className="group/cta flex h-11 items-center gap-2 rounded-full pr-2 pl-5 text-[14px] font-semibold no-underline outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={{ background: TILE.ink, color: "var(--surface-1)", ["--tw-ring-color" as string]: TILE.ink, ["--tw-ring-offset-color" as string]: TILE.bg }}
                          >
                            Shop {x.name.toLowerCase()}
                            <span className="grid h-7 w-7 place-items-center rounded-full transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-rotate-45" style={{ background: TILE.accent, color: TILE.ink }} aria-hidden="true">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14M13 6l6 6-6 6" />
                              </svg>
                            </span>
                          </a>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Autoplay progress */}
                {on && autoplay && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-30 h-[3px]" style={{ background: TILE.faint }}>
                    <span
                      key={cycle}
                      className="block h-full origin-left"
                      style={{ background: TILE.ink, animation: `fcb-progress ${interval}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                      onAnimationEnd={() => go(i + 1)}
                    />
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {panels[active]?.name}: {panels[active]?.headline}
        </p>
      </div>
    </section>
  );
}
