"use client";

/**
 * Product Carousel Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface CarouselSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  specs: string[];
}

export interface ProductCarouselBlockProps {
  slides?: CarouselSlide[];
  /** Seconds per slide when autoplaying. */
  interval?: number;
  autoplay?: boolean;
  currency?: string;
  onShop?: (slide: CarouselSlide) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", panel: "var(--foreground)", title: "var(--surface-1)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", track: "color-mix(in srgb, var(--foreground) 14%, transparent)", btnBg: "var(--surface-1)", btnText: "var(--foreground)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", outer: "var(--foreground)" },
  light: { bg: "var(--surface-1)", panel: "var(--surface-2)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", track: "color-mix(in srgb, var(--foreground) 14%, transparent)", btnBg: "var(--foreground)", btnText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", outer: "var(--foreground)" },
};
const SLIDES: CarouselSlide[] = [
  { id: "earbuds", eyebrow: "New · Audio", title: "Wireless Headphones", description: "Noise cancelling that fits in a pocket. 30 hours with the case.", price: 129, image: "/demo-media/produits/headphones.webp", specs: ["ANC", "30h battery", "IPX4"] },
  { id: "watch", eyebrow: "Best seller", title: "Minimal Watch", description: "A slim matte case on soft leather. Nothing on the dial you don't need.", price: 79, compareAtPrice: 129, image: "/demo-media/produits/watch.webp", specs: ["40mm", "Quartz", "3 ATM"] },
  { id: "shoes", eyebrow: "Running", title: "Carved Stool", description: "Light mesh, springy foam and grip for road and track.", price: 99, compareAtPrice: 149, image: "/demo-media/produits/stool.webp", specs: ["248 g", "8 mm drop", "Recycled mesh"] },
  { id: "stand", eyebrow: "Desk setup", title: "Laptop", description: "Raises your screen to eye level and folds flat for the bag.", price: 49, compareAtPrice: 89, image: "/demo-media/produits/laptop.webp", specs: ["Aluminium", "6 heights", "Folds flat"] },
];

function Bar({ i, active, progress, done, color, track }: { i: number; active: number; progress: MotionValue<number>; done: boolean; color: string; track: string }) {
  const width = useTransform(progress, (v) => `${(i === active ? v : done ? 1 : 0) * 100}%`);
  return (
    <span className="block h-[3px] w-full overflow-hidden rounded-full" style={{ background: track }}>
      <motion.span className="block h-full rounded-full" style={{ width, background: color }} />
    </span>
  );
}

export function ProductCarouselBlock({ slides = SLIDES, interval = 5, autoplay = true, currency = "$", onShop, theme: themeProp, className }: ProductCarouselBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [index, setIndex] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const [paused, setPaused] = React.useState(false);
  const progress = useMotionValue(0);
  const slide = slides[index];

  const go = React.useCallback(
    (i: number, d?: number) => {
      const n = (i + slides.length) % slides.length;
      setDir(d ?? (n > index ? 1 : -1));
      setIndex(n);
      progress.set(0);
    },
    [slides.length, index, progress],
  );

  React.useEffect(() => {
    if (!autoplay || paused || reduce) return;
    const c = animate(progress, 1, { duration: interval * (1 - progress.get()), ease: "linear", onComplete: () => go(index + 1, 1) });
    return () => c.stop();
  }, [autoplay, paused, reduce, interval, index, go, progress]);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg }} aria-roledescription="carousel" aria-label="Featured products">
      <div className="mx-auto max-w-6xl px-4 py-10 @[640px]:px-8">
        <div
          className="relative overflow-hidden rounded-xl"
          style={{ background: p.panel, color: p.title }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(index + 1, 1);
            if (e.key === "ArrowLeft") go(index - 1, -1);
          }}
        >
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}: ${slide.title}`}
              className="grid min-h-[520px] grid-cols-1 @[820px]:min-h-[480px] @[820px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
              drag={reduce ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -70 || info.velocity.x < -400) go(index + 1, 1);
                else if (info.offset.x > 70 || info.velocity.x > 400) go(index - 1, -1);
              }}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="relative z-[1] flex flex-col justify-center px-7 pt-8 pb-4 @[640px]:px-12 @[820px]:pb-16">
                <motion.p className="m-0 text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: p.accent }} initial={reduce ? false : { opacity: 0, x: dir * 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}>
                  {slide.eyebrow}
                </motion.p>
                <motion.h2 className="m-0 mt-3 text-[38px] leading-[1] font-semibold tracking-[-0.04em] @[640px]:text-[58px]" initial={reduce ? false : { opacity: 0, x: dir * 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
                  {slide.title}
                </motion.h2>
                <motion.p className="m-0 mt-4 max-w-[34ch] text-[15px] leading-relaxed" style={{ color: p.muted }} initial={reduce ? false : { opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}>
                  {slide.description}
                </motion.p>
                <motion.ul className="m-0 mt-5 flex list-none flex-wrap gap-1.5 p-0" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
                  {slide.specs.map((s) => (
                    <li key={s} className="rounded-full border px-3 py-1 text-[12px]" style={{ borderColor: p.line, color: p.title }}>
                      {s}
                    </li>
                  ))}
                </motion.ul>
                <motion.div className="mt-7 flex flex-wrap items-center gap-4" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.24 }}>
                  <button type="button" onClick={() => onShop?.(slide)} className={cn("group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-0 px-6 text-[15px] font-semibold", focus)} style={{ background: p.btnBg, color: p.btnText, ...ring }}>
                    Shop now
                    <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </button>
                  <span className="flex items-baseline gap-2">
                    <span className="text-[22px] font-semibold tabular-nums">{money(slide.price)}</span>
                    {slide.compareAtPrice && (
                      <span className="text-[14px] tabular-nums line-through" style={{ color: p.muted }}>
                        {money(slide.compareAtPrice)}
                      </span>
                    )}
                  </span>
                </motion.div>
              </div>
              <div className="relative min-h-[260px] select-none @[820px]:min-h-0">
                <motion.img
                  src={slide.image}
                  alt={slide.title}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain object-center @[820px]:pb-14"
                  initial={reduce ? false : { scale: 1.12, x: dir * 80, opacity: 0 }}
                  animate={{ scale: 1, x: 0, opacity: 1 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span key={`n-${slide.id}`} className="pointer-events-none absolute top-6 right-7 text-[96px] leading-none font-semibold tracking-[-0.05em] tabular-nums @[820px]:text-[140px]" style={{ color: "color-mix(in srgb, var(--foreground) 6%, transparent)" }} initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }} aria-hidden="true">
                  0{index + 1}
                </motion.span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="absolute right-0 bottom-0 left-0 z-[2] flex items-center gap-4 px-7 pb-6 @[640px]:px-12">
            <div className="flex flex-1 gap-2" role="tablist" aria-label="Choose a product">
              {slides.map((s, i) => (
                <button key={s.id} type="button" role="tab" aria-selected={i === index} aria-label={s.title} onClick={() => go(i)} className={cn("flex-1 cursor-pointer rounded border-0 bg-transparent py-2", focus)} style={ring}>
                  <Bar i={i} active={index} progress={progress} done={i < index} color={p.title} track={p.track} />
                  <span className="mt-2 hidden truncate text-left text-[11.5px] @[640px]:block" style={{ color: i === index ? p.title : p.muted }}>
                    {s.title}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => setPaused((x) => !x)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} aria-pressed={paused} className={cn("grid h-10 w-10 cursor-pointer place-items-center rounded-full border bg-transparent", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                {paused ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4v16l13-8z" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                  </svg>
                )}
              </button>
              {[-1, 1].map((d) => (
                <button key={d} type="button" onClick={() => go(index + d, d)} aria-label={d < 0 ? "Previous slide" : "Next slide"} aria-controls={`${uid}-live`} className={cn("grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0", focus)} style={{ background: p.btnBg, color: p.btnText, ...ring }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={d < 0 ? "M15 18 9 12l6-6" : "m9 18 6-6-6-6"} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <p id={`${uid}-live`} className="sr-only" aria-live={paused ? "polite" : "off"}>
            {slide.title}, {money(slide.price)}
          </p>
        </div>
      </div>
    </section>
  );
}

export default ProductCarouselBlock;
