"use client";

/**
 * Product Features Block, from ReactFrame (https://reactframe.com).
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

export interface ProductFeature {
  id: string;
  title: string;
  body: string;
  image: string;
  /** Point the photo zooms toward, in percent. */
  focus?: { x: number; y: number };
  stat?: { value: string; label: string };
}

export interface ProductFeaturesBlockProps {
  eyebrow?: string;
  title?: string;
  features?: ProductFeature[];
  specs?: { label: string; value: string }[];
  /** Seconds each feature stays before the next one plays. */
  interval?: number;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", photo: "var(--foreground)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", photo: "var(--surface-2)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const FEATURES: ProductFeature[] = [
  { id: "case", title: "A 7 mm case", body: "Brushed steel with a matte black finish, thin enough to slide under a shirt cuff.", image: "/demo-media/produits/watch.webp", focus: { x: 50, y: 50 }, stat: { value: "7 mm", label: "thin" } },
  { id: "dial", title: "Nothing extra on the dial", body: "Twelve indices and two hands. Easy to read at a glance, quiet the rest of the time.", image: "/demo-media/produits/watch.webp", focus: { x: 50, y: 48 }, stat: { value: "2", label: "hands" } },
  { id: "strap", title: "Quick-release strap", body: "Vegetable-tanned leather that softens with wear. Swap it without tools in seconds.", image: "/demo-media/produits/watch.webp", focus: { x: 50, y: 30 }, stat: { value: "5 s", label: "to swap" } },
  { id: "water", title: "Made for every day", body: "3 ATM water resistance for rain and hand washing, and a battery that lasts about three years.", image: "/demo-media/produits/watch.webp", focus: { x: 50, y: 60 }, stat: { value: "3 yr", label: "battery" } },
];
const SPECS = [
  { label: "Case", value: "40 mm stainless steel" },
  { label: "Movement", value: "Japanese quartz" },
  { label: "Glass", value: "Scratch-resistant mineral" },
  { label: "Water", value: "3 ATM (30 m)" },
  { label: "Strap", value: "20 mm leather" },
  { label: "Warranty", value: "2 years" },
];

function Bar({ active, progress, done, color, track }: { active: boolean; progress: MotionValue<number>; done: boolean; color: string; track: string }) {
  const h = useTransform(progress, (v) => `${(active ? v : done ? 1 : 0) * 100}%`);
  return (
    <span className="relative block w-[2px] self-stretch overflow-hidden rounded-full" style={{ background: track }}>
      <motion.span className="absolute inset-x-0 top-0 block rounded-full" style={{ height: h, background: color }} />
    </span>
  );
}

export function ProductFeaturesBlock({ eyebrow = "Minimal Watch", title = "Designed to disappear on your wrist", features = FEATURES, specs = SPECS, interval = 5, theme: themeProp, className }: ProductFeaturesBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const progress = useMotionValue(0);
  const f = features[index];

  const go = React.useCallback(
    (i: number) => {
      setIndex((i + features.length) % features.length);
      progress.set(0);
    },
    [features.length, progress],
  );
  React.useEffect(() => {
    if (paused || reduce) return;
    const c = animate(progress, 1, { duration: interval * (1 - progress.get()), ease: "linear", onComplete: () => go(index + 1) });
    return () => c.stop();
  }, [paused, reduce, interval, index, go, progress]);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }} aria-labelledby={`${uid}-t`}>
      <div className="mx-auto max-w-6xl px-4 py-12 @[640px]:px-8">
        <p className="m-0 text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: p.accent }}>
          {eyebrow}
        </p>
        <h2 id={`${uid}-t`} className="m-0 mt-3 max-w-[20ch] text-[32px] leading-[1.05] font-semibold tracking-[-0.03em] @[640px]:text-[46px]">
          {title}
        </h2>

        <div className="mt-9 grid grid-cols-1 items-start gap-8 @[860px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @[860px]:gap-12" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {/* Photo */}
          <div className="relative aspect-square w-full overflow-hidden rounded-xl @[860px]:sticky @[860px]:top-8" style={{ background: p.photo }}>
            <AnimatePresence initial={false}>
              <motion.img
                key={f.id}
                src={f.image}
                alt={`${eyebrow}: ${f.title}`}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ transformOrigin: `${f.focus?.x ?? 50}% ${f.focus?.y ?? 50}%` }}
                initial={reduce ? false : { opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: reduce ? 1 : [1, 1.06] }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ opacity: { duration: 0.6 }, scale: { duration: interval + 1, ease: "linear" } }}
              />
            </AnimatePresence>
            {f.stat && (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={f.id} className="absolute bottom-4 left-4 rounded-xl px-4 py-3  " style={{ background: "rgba(255,255,255,0.88)", color: "var(--foreground)" }} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.35, delay: reduce ? 0 : 0.15 }}>
                  <span className="block text-[26px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{f.stat.value}</span>
                  <span className="mt-1 block text-[12px] text-foreground/55">{f.stat.label}</span>
                </motion.div>
              </AnimatePresence>
            )}
            <span className="absolute top-4 right-4 rounded-full bg-surface-1/85 px-2.5 py-1 text-[11.5px] font-medium text-foreground tabular-nums " aria-hidden="true">
              {String(index + 1).padStart(2, "0")} / {String(features.length).padStart(2, "0")}
            </span>
          </div>

          {/* Feature list */}
          <div>
            <div role="tablist" aria-orientation="vertical" aria-label="Features" className="flex flex-col">
              {features.map((x, i) => {
                const on = i === index;
                return (
                  <button
                    key={x.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    tabIndex={on ? 0 : -1}
                    aria-controls={`${uid}-panel`}
                    onClick={() => go(i)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const n = (i + (e.key === "ArrowDown" ? 1 : -1) + features.length) % features.length;
                        go(n);
                        (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
                      }
                    }}
                    className="group flex cursor-pointer gap-4 border-0 bg-transparent py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    style={{ color: p.title, ...ring }}
                  >
                    <Bar active={on} progress={progress} done={reduce ? on : i < index} color={p.title} track={p.line} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-3">
                        <span className="text-[12px] tabular-nums" style={{ color: p.muted }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[19px] font-semibold tracking-[-0.01em] transition-opacity" style={{ opacity: on ? 1 : 0.45 }}>
                          {x.title}
                        </span>
                      </span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span key="b" id={`${uid}-panel`} role="tabpanel" className="block overflow-hidden" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                            <span className="block pt-2 pl-[30px] text-[14.5px] leading-relaxed" style={{ color: p.body }}>
                              {x.body}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                );
              })}
            </div>
            <dl className="m-0 mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border" style={{ borderColor: p.line, background: p.line }}>
              {specs.map((s) => (
                <div key={s.label} className="px-4 py-3" style={{ background: p.card }}>
                  <dt className="text-[11.5px]" style={{ color: p.muted }}>
                    {s.label}
                  </dt>
                  <dd className="m-0 mt-0.5 text-[13.5px] font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductFeaturesBlock;
