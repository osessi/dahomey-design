"use client";

/**
 * Mobile Filter Modal, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface MobileFilterProduct {
  id: string;
  name: string;
  price: number;
  was?: number;
  image: string;
  category: string;
  color: string;
  rating: number;
  inStock: boolean;
}
type Sort = "featured" | "price-asc" | "price-desc" | "rating";
type Filters = { categories: string[]; colors: string[]; max: number; rating: number; inStock: boolean; sort: Sort };

export interface MobileFilterModalProps {
  title?: string;
  products?: MobileFilterProduct[];
  colors?: Record<string, string>;
  currency?: string;
  /** Called when the shopper taps Show results. */
  onApply?: (filters: Filters) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    phone: "var(--surface-1)",
    sheet: "var(--surface-2)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 55%, transparent)",
  },
  light: {
    bg: "var(--background)",
    phone: "var(--surface-1)",
    sheet: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 30%, transparent)",
  },
};

const L = "/demo/blocks/product-list";
const PRODUCTS: MobileFilterProduct[] = [
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", category: "Audio", color: "Black", rating: 4.7, inStock: true },
  { id: "headphones", name: "Studio Headphones", price: 199, image: "/demo-media/produits/headphones.webp", category: "Audio", color: "Grey", rating: 4.6, inStock: false },
  { id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", category: "Wearables", color: "Black", rating: 4.8, inStock: true },
  { id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", category: "Outdoor", color: "Grey", rating: 4.5, inStock: true },
  { id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", category: "Outdoor", color: "Black", rating: 4.9, inStock: true },
  { id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", category: "Desk", color: "Silver", rating: 4.6, inStock: true },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", category: "Desk", color: "Black", rating: 4.4, inStock: true },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", category: "Desk", color: "Sand", rating: 4.8, inStock: true },
];
const COLORS: Record<string, string> = { Black: "var(--foreground)", Grey: "var(--muted-foreground)", Silver: "var(--surface-3)", Sand: "var(--primary)" };
const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];
const MAX = 200;
const EMPTY: Filters = { categories: [], colors: [], max: MAX, rating: 0, inStock: false, sort: "featured" };
const money = (n: number, c: string) => `${c}${n % 1 ? n.toFixed(2) : n}`;
const toggle = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);
const apply = (list: MobileFilterProduct[], f: Filters) =>
  list
    .filter((x) => (!f.categories.length || f.categories.includes(x.category)) && (!f.colors.length || f.colors.includes(x.color)) && (f.max >= MAX || x.price <= f.max) && x.rating >= f.rating && (!f.inStock || x.inStock))
    .sort((a, b) => (f.sort === "price-asc" ? a.price - b.price : f.sort === "price-desc" ? b.price - a.price : f.sort === "rating" ? b.rating - a.rating : 0));

export function MobileFilterModal({ title = "Shop all", products = PRODUCTS, colors = COLORS, currency = "$", onApply, theme: themeProp, className }: MobileFilterModalProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [applied, setApplied] = React.useState<Filters>(EMPTY);
  const [draft, setDraft] = React.useState<Filters>(EMPTY);
  const [open, setOpen] = React.useState(false);
  const [section, setSection] = React.useState<string | null>("category");
  const openerRef = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const categories = React.useMemo(() => [...new Set(products.map((x) => x.category))], [products]);
  const results = apply(products, applied);
  const preview = apply(products, draft).length;
  const activeCount = applied.categories.length + applied.colors.length + (applied.max < MAX ? 1 : 0) + (applied.rating ? 1 : 0) + (applied.inStock ? 1 : 0);

  const show = () => {
    setDraft(applied);
    setOpen(true);
  };
  const close = React.useCallback(() => {
    setOpen(false);
    setTimeout(() => openerRef.current?.focus(), 0);
  }, []);
  const commit = () => {
    setApplied(draft);
    onApply?.(draft);
    close();
  };

  React.useEffect(() => {
    if (!open) return;
    const el = sheetRef.current;
    const t = setTimeout(() => el?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("button:not([disabled]), input")];
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) close();
  };
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const summary: Record<string, string> = {
    sort: SORTS.find((s) => s.id === draft.sort)!.label,
    category: draft.categories.length ? draft.categories.join(", ") : "All",
    price: draft.max >= MAX ? "Any" : `Up to ${money(draft.max, currency)}`,
    color: draft.colors.length ? draft.colors.join(", ") : "Any",
    rating: draft.rating ? `${draft.rating}★ & up` : "Any",
  };

  const group = (id: string, label: string, body: React.ReactNode) => {
    const isOpen = section === id;
    return (
      <div key={id} className="border-b" style={{ borderColor: p.line }}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${uid}-${id}`}
          onClick={() => setSection(isOpen ? null : id)}
          className={cn("flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-5 py-4 text-left", focus)}
          style={{ color: p.title }}
        >
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">{label}</span>
            {!isOpen && (
              <span className="block truncate text-[12.5px]" style={{ color: summary[id] && summary[id] !== "Any" && summary[id] !== "All" && summary[id] !== "Featured" ? p.accent : p.muted }}>
                {summary[id]}
              </span>
            )}
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={cn("transition-transform", isOpen && "rotate-180")} style={{ color: p.muted }}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div id={`${uid}-${id}`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
              <div className="px-5 pb-5">{body}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };
  const chip = (on: boolean) => ({ background: on ? p.buttonBg : "transparent", color: on ? p.buttonText : p.title, borderColor: on ? p.buttonBg : p.line });

  return (
    <section aria-labelledby={`${uid}-h`} className={cn("relative flex w-full justify-center px-4 py-10 sm:px-8", className)} style={{ background: p.bg, color: p.title, "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.phone } as React.CSSProperties}>
      {/* Phone-width column (full width on phones) */}
      <div className="relative h-[700px] w-full max-w-[400px] overflow-hidden rounded-xl border" style={{ background: p.phone, borderColor: p.line }}>
        <div className="h-full overflow-y-auto overscroll-contain px-4 pt-5 pb-24" inert={open ? true : undefined}>
          <h2 id={`${uid}-h`} className="m-0 text-[22px] font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          <p className="m-0 mt-0.5 text-[13px]" style={{ color: p.muted }} aria-live="polite">
            {results.length} products
          </p>
          <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0">
            <AnimatePresence initial={false}>
              {results.map((x) => (
                <motion.li key={x.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                  <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                    <img src={x.image} alt={x.name} width={300} height={300} className={cn("h-full w-full object-contain p-3", !x.inStock && "opacity-50 grayscale")} />
                    {x.was && (
                      <span className="absolute top-2 left-2 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: p.accent, color: p.accentText }}>
                        −{Math.round((1 - x.price / x.was) * 100)}%
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-2 truncate text-[13px] font-medium">{x.name}</p>
                  <p className="m-0 text-[12.5px] tabular-nums" style={{ color: p.body }}>
                    {money(x.price, currency)} <span style={{ color: p.star }}>★</span> {x.rating}
                  </p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {!results.length && (
            <p className="m-0 mt-10 text-center text-[14px]" style={{ color: p.muted }}>
              Nothing matches. Loosen a filter.
            </p>
          )}
        </div>

        {/* Floating trigger */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
          <button
            ref={openerRef}
            type="button"
            onClick={show}
            aria-haspopup="dialog"
            className={cn("pointer-events-auto flex h-12 cursor-pointer items-center gap-2 rounded-full border-0 px-5 text-[14px] font-semibold ", focus)}
            style={{ background: p.buttonBg, color: p.buttonText }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="8" cy="17" r="2" />
            </svg>
            Filter & sort
            {activeCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold" style={{ background: p.accent, color: p.accentText }}>
                {activeCount}
              </span>
            )}
          </button>
        </div>

        {/* Sheet */}
        <AnimatePresence>
          {open && (
            <motion.div
              className="absolute inset-0 z-20 flex flex-col justify-end"
              style={{ background: p.scrim }}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              onMouseDown={(e) => e.target === e.currentTarget && close()}
            >
              <motion.div
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${uid}-st`}
                initial={reduce ? false : { y: "100%" }}
                animate={{ y: 0 }}
                exit={reduce ? undefined : { y: "100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
                drag={reduce ? false : "y"}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={onDragEnd}
                className="flex max-h-[92%] flex-col rounded-t-xl"
                style={{ background: p.sheet }}
              >
                <div className="flex shrink-0 cursor-grab flex-col items-center pt-2.5 active:cursor-grabbing">
                  <span aria-hidden="true" className="h-1.5 w-10 rounded-full" style={{ background: p.line }} />
                  <div className="flex w-full items-center justify-between px-5 pt-3 pb-3">
                    <h3 id={`${uid}-st`} className="m-0 text-[17px] font-semibold">
                      Filter & sort
                    </h3>
                    <button
                      type="button"
                      data-autofocus
                      onClick={close}
                      aria-label="Close filters"
                      className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 text-[20px]", focus)}
                      style={{ background: p.ghost, color: p.title }}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t" style={{ borderColor: p.line }} onPointerDownCapture={(e) => e.stopPropagation()}>
                  {group(
                    "sort",
                    "Sort by",
                    <div role="radiogroup" aria-label="Sort by" className="flex flex-col gap-1">
                      {SORTS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={draft.sort === s.id}
                          onClick={() => setDraft((d) => ({ ...d, sort: s.id }))}
                          className={cn("flex cursor-pointer items-center justify-between rounded-xl border-0 px-3 py-2.5 text-left text-[14px]", focus)}
                          style={{ background: draft.sort === s.id ? p.ghost : "transparent", color: p.title }}
                        >
                          {s.label}
                          <span aria-hidden="true" className="flex h-4 w-4 items-center justify-center rounded-full border-2" style={{ borderColor: draft.sort === s.id ? p.accent : p.line }}>
                            {draft.sort === s.id && <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent }} />}
                          </span>
                        </button>
                      ))}
                    </div>,
                  )}
                  {group(
                    "category",
                    "Category",
                    <div className="flex flex-wrap gap-2">
                      {categories.map((c) => {
                        const on = draft.categories.includes(c);
                        const n = apply(products, { ...draft, categories: [c] }).length;
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setDraft((d) => ({ ...d, categories: toggle(d.categories, c) }))}
                            className={cn("flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13.5px]", focus)}
                            style={chip(on)}
                          >
                            {c}
                            <span className="text-[11.5px] opacity-60">{n}</span>
                          </button>
                        );
                      })}
                    </div>,
                  )}
                  {group(
                    "price",
                    "Price",
                    <div>
                      <div className="flex justify-between text-[13px]">
                        <span style={{ color: p.muted }}>Up to</span>
                        <span className="font-semibold tabular-nums">{draft.max >= MAX ? "Any price" : money(draft.max, currency)}</span>
                      </div>
                      <label htmlFor={`${uid}-max`} className="sr-only">
                        Maximum price
                      </label>
                      <input id={`${uid}-max`} type="range" min={20} max={MAX} step={10} value={draft.max} onChange={(e) => setDraft((d) => ({ ...d, max: Number(e.target.value) }))} className="mt-3 w-full" style={{ accentColor: p.accent }} />
                    </div>,
                  )}
                  {group(
                    "color",
                    "Colour",
                    <div className="flex flex-wrap gap-3">
                      {Object.entries(colors).map(([name, hex]) => {
                        const on = draft.colors.includes(name);
                        return (
                          <button
                            key={name}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setDraft((d) => ({ ...d, colors: toggle(d.colors, name) }))}
                            className={cn("flex cursor-pointer flex-col items-center gap-1.5 border-0 bg-transparent p-0 text-[12px]", focus)}
                            style={{ color: on ? p.title : p.body }}
                          >
                            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2" style={{ borderColor: on ? p.accent : "transparent" }}>
                              <span className="h-8 w-8 rounded-full ring-1 ring-background/15" style={{ background: hex }} />
                            </span>
                            {name}
                          </button>
                        );
                      })}
                    </div>,
                  )}
                  {group(
                    "rating",
                    "Rating",
                    <div role="radiogroup" aria-label="Minimum rating" className="flex gap-2">
                      {[0, 4.5, 4.7].map((r) => (
                        <button
                          key={r}
                          type="button"
                          role="radio"
                          aria-checked={draft.rating === r}
                          onClick={() => setDraft((d) => ({ ...d, rating: r }))}
                          className={cn("h-10 flex-1 cursor-pointer rounded-xl border text-[13px]", focus)}
                          style={chip(draft.rating === r)}
                        >
                          {r ? `${r}★+` : "Any"}
                        </button>
                      ))}
                    </div>,
                  )}
                  <div className="flex items-center justify-between px-5 py-4 text-[15px] font-semibold">
                    <span id={`${uid}-stock`}>In stock only</span>
                    <button
                      type="button"
                      role="switch"
                      aria-labelledby={`${uid}-stock`}
                      aria-checked={draft.inStock}
                      onClick={() => setDraft((d) => ({ ...d, inStock: !d.inStock }))}
                      className={cn("relative h-7 w-12 cursor-pointer rounded-full border-0 p-0 transition-colors", focus)}
                      style={{ background: draft.inStock ? p.accent : p.line }}
                    >
                      <motion.span className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-surface-1 shadow" animate={{ x: draft.inStock ? 20 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} />
                    </button>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 border-t px-5 pt-3 pb-5" style={{ borderColor: p.line }}>
                  <button type="button" onClick={() => setDraft(EMPTY)} className={cn("h-12 cursor-pointer rounded-full border px-5 text-[14px] font-semibold", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title }}>
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={commit}
                    disabled={preview === 0}
                    className={cn("h-12 flex-1 cursor-pointer rounded-full border-0 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-40", focus)}
                    style={{ background: p.buttonBg, color: p.buttonText }}
                    aria-live="polite"
                  >
                    {preview ? `Show ${preview} result${preview === 1 ? "" : "s"}` : "No results"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
