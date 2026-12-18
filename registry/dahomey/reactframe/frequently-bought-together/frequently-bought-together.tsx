"use client";

/**
 * Frequently Bought Together, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface BundleItem {
  id: string;
  name: string;
  price: number;
  was?: number;
  image: string;
  rating?: number;
  /** Image zoom inside its tile (1 = as is). */
  zoom?: number;
}
export interface BundleTier {
  /** Number of items needed. */
  count: number;
  /** Discount in percent. */
  off: number;
}
export interface FrequentlyBoughtTogetherProps {
  /** The first item is the product being viewed and is always included. */
  items?: BundleItem[];
  tiers?: BundleTier[];
  currency?: string;
  title?: string;
  onAdd?: (items: BundleItem[], total: number) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 35%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 12%, transparent)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 10%, transparent)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const ITEMS: BundleItem[] = [
  { id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", rating: 4.8 },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", rating: 4.6, zoom: 1.1 },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", rating: 4.9, zoom: 1.3 },
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", rating: 4.7, zoom: 1.35 },
];
const TIERS: BundleTier[] = [
  { count: 2, off: 5 },
  { count: 3, off: 10 },
  { count: 4, off: 15 },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;

/** Tweens a money value by writing to the DOM, so counting doesn't re-render the block. */
function Amount({ value, currency, className, style }: { value: number; currency: string; className?: string; style?: React.CSSProperties }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const prev = React.useRef(value);
  const reduce = useReducedMotion();
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = money(value, currency);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, { duration: 0.5, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = money(v, currency)) });
    prev.current = value;
    return () => c.stop();
  }, [value, currency, reduce]);
  return (
    <span ref={ref} className={className} style={style}>
      {money(value, currency)}
    </span>
  );
}

function Check({ on, p }: { on: boolean; p: Palette }) {
  return (
    <span className="grid size-6 place-items-center rounded-full border-2 transition-colors" style={{ borderColor: on ? p.accent : p.lineHi, background: on ? p.accent : "transparent" }}>
      <motion.svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={p.accentText} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d="M5 12.5 10 17l9-10" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.22 }} />
      </motion.svg>
    </span>
  );
}

export function FrequentlyBoughtTogether({ items = ITEMS, tiers = TIERS, currency = "$", title = "Frequently bought together", onAdd, theme: themeProp, className }: FrequentlyBoughtTogetherProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [picked, setPicked] = React.useState<string[]>(() => items.slice(0, 3).map((i) => i.id));
  const [state, setState] = React.useState<"idle" | "adding" | "added">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const main = items[0];
  const chosen = items.filter((i) => i.id === main.id || picked.includes(i.id));
  const n = chosen.length;
  const tier = [...tiers].reverse().find((t) => n >= t.count) ?? null;
  const next = tiers.find((t) => t.count > n) ?? null;
  const subtotal = chosen.reduce((s, i) => s + i.price, 0);
  const off = tier ? Math.round(subtotal * tier.off) / 100 : 0;
  const total = subtotal - off;
  const listSave = chosen.reduce((s, i) => s + (i.was ? i.was - i.price : 0), 0) + off;

  const toggle = (id: string) => {
    if (id === main.id) return;
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
    setState("idle");
  };
  const add = async () => {
    if (state === "adding") return;
    setState("adding");
    await Promise.all([onAdd?.(chosen, total), new Promise((r) => setTimeout(r, reduce ? 0 : 800))]);
    setState("added");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2600);
  };

  return (
    <section className={cn("w-full px-4 py-12 sm:px-8 sm:py-16", className)} style={{ background: p.bg, color: p.body }}>
      <div className="mx-auto w-full max-w-[1040px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]" style={{ color: p.title }}>
              {title}
            </h2>
            <p className="mt-1 text-[14px]">Customers who bought the {main.name} often added these.</p>
          </div>
          <p className="text-[13px]" style={{ color: p.muted }}>
            {n} of {items.length} selected
          </p>
        </div>

        {/* Items */}
        <ul className="mt-7 grid grid-cols-2 gap-3 md:flex md:items-stretch md:gap-0">
          {items.map((it, i) => {
            const isMain = it.id === main.id;
            const on = isMain || picked.includes(it.id);
            return (
              <React.Fragment key={it.id}>
                {i > 0 ? (
                  <li aria-hidden="true" className="hidden w-9 shrink-0 place-items-center md:grid">
                    <motion.span animate={{ opacity: on ? 1 : 0.3, scale: on ? 1 : 0.8 }} className="grid size-7 place-items-center rounded-full" style={{ background: p.ghost, color: p.title }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </motion.span>
                  </li>
                ) : null}
                <li className="min-w-0 md:flex-1">
                  <motion.div
                    role={isMain ? undefined : "checkbox"}
                    aria-checked={isMain ? undefined : on}
                    aria-label={isMain ? undefined : `${it.name}, ${money(it.price, currency)}`}
                    tabIndex={isMain ? undefined : 0}
                    onClick={() => toggle(it.id)}
                    onKeyDown={(e) => !isMain && (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggle(it.id))}
                    animate={{ opacity: on ? 1 : 0.55 }}
                    whileTap={isMain || reduce ? undefined : { scale: 0.97 }}
                    className={cn("relative flex h-full flex-col rounded-xl border p-2.5 outline-none focus-visible:ring-2", !isMain && "cursor-pointer")}
                    style={{ borderColor: on ? (isMain ? p.lineHi : p.accent) : p.line, background: p.card, ["--tw-ring-color" as string]: p.lineHi }}
                  >
                    <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                      <img src={it.image} alt={isMain ? it.name : ""} width={600} height={600} className="h-full w-full object-cover transition-[filter] duration-300" style={{ transform: `scale(${it.zoom ?? 1})`, filter: on ? "none" : "grayscale(1)" }} />
                      <span className="absolute top-2 right-2">
                        {isMain ? (
                          <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: "var(--foreground)", color: "var(--surface-1)" }}>
                            This item
                          </span>
                        ) : (
                          <Check on={on} p={p} />
                        )}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
                      <p className="truncate text-[14px] font-medium" style={{ color: p.title }}>
                        {it.name}
                      </p>
                      {it.rating ? (
                        <p className="mt-0.5 flex items-center gap-1 text-[12px]" style={{ color: p.muted }}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill={p.star} aria-hidden="true">
                            <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" />
                          </svg>
                          {it.rating}
                        </p>
                      ) : null}
                      <p className="mt-auto flex items-baseline gap-2 pt-2 text-[14px] tabular-nums">
                        <span className="font-semibold" style={{ color: p.title }}>
                          {money(it.price, currency)}
                        </span>
                        {it.was ? (
                          <span className="text-[12px] line-through" style={{ color: p.muted }}>
                            {money(it.was, currency)}
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </motion.div>
                </li>
              </React.Fragment>
            );
          })}
        </ul>

        {/* Summary */}
        <div className="mt-4 grid gap-5 rounded-xl border p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8 md:p-6" style={{ borderColor: p.line, background: p.card }}>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2" aria-label="Bundle discounts">
              {tiers.map((t) => {
                const active = tier?.count === t.count;
                return (
                  <motion.span
                    key={t.count}
                    animate={{ background: active ? p.accent : p.ghost, color: active ? p.accentText : n >= t.count ? p.title : p.muted, scale: active && !reduce ? [1, 1.08, 1] : 1 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-full px-3 py-1 text-[12px] font-semibold tabular-nums"
                    aria-current={active || undefined}
                  >
                    {t.count} items · {t.off}% off
                  </motion.span>
                );
              })}
            </div>
            <div className="relative mt-3 h-5 text-[14px]" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={`${n}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="absolute inset-0 truncate">
                  {next ? (
                    <>
                      Add {next.count - n} more to get <span style={{ color: p.title }}>{next.off}% off</span> the bundle.
                    </>
                  ) : (
                    <span style={{ color: p.accent }}>Best bundle price unlocked.</span>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center md:gap-6">
            <div className="sm:text-right">
              <p className="text-[12px]" style={{ color: p.muted }}>
                Total for {n} item{n === 1 ? "" : "s"}
              </p>
              <p className="flex items-baseline gap-2 sm:justify-end">
                <Amount value={total} currency={currency} className="text-[26px] font-semibold tracking-tight tabular-nums" style={{ color: p.title }} />
                {off ? <Amount value={subtotal} currency={currency} className="text-[14px] tabular-nums line-through" style={{ color: p.muted }} /> : null}
              </p>
              <AnimatePresence initial={false}>
                {listSave > 0 ? (
                  <motion.p key="save" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-[12px] font-medium" style={{ color: p.accent }}>
                    You save <Amount value={listSave} currency={currency} />
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
            <motion.button
              type="button"
              onClick={add}
              disabled={state === "adding"}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              animate={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? p.accentText : p.buttonText }}
              className="relative h-12 min-w-[210px] overflow-hidden rounded-full px-6 text-[15px] font-semibold whitespace-nowrap"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={state === "idle" ? `idle-${n}` : state}
                  initial={reduce ? false : { y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -16, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center justify-center gap-2"
                >
                  {state === "adding" ? (
                    <>
                      <motion.span className="size-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} aria-hidden="true" />
                      Adding…
                    </>
                  ) : state === "added" ? (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5 10 17l9-10" />
                      </svg>
                      {n} items added
                    </>
                  ) : n === 1 ? (
                    "Add to cart"
                  ) : (
                    `Add all ${n} to cart`
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FrequentlyBoughtTogether;
