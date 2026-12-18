"use client";

/**
 * Horizontal Filter Bar, from ReactFrame (https://reactframe.com).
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

export interface FilterBarProduct {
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
type MenuId = "category" | "price" | "color" | "rating" | "sort" | null;

export interface HorizontalFilterBarProps {
  title?: string;
  products?: FilterBarProduct[];
  /** Swatch colours by name. */
  colors?: Record<string, string>;
  currency?: string;
  onFiltersChange?: (filters: { categories: string[]; colors: string[]; min: number; max: number; rating: number; sale: boolean; inStock: boolean; sort: Sort }) => void;
  onAdd?: (product: FilterBarProduct) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    bar: "var(--surface-1)",
    menu: "var(--surface-2)",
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
  },
  light: {
    bg: "var(--surface-1)",
    bar: "var(--background)",
    menu: "var(--surface-1)",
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
  },
};

const L = "/demo/blocks/product-list";
const PRODUCTS: FilterBarProduct[] = [
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", category: "Audio", color: "Black", rating: 4.7, inStock: true },
  { id: "headphones", name: "Studio Headphones", price: 199, image: "/demo-media/produits/headphones.webp", category: "Audio", color: "Grey", rating: 4.6, inStock: false },
  { id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", category: "Wearables", color: "Black", rating: 4.8, inStock: true },
  { id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", category: "Outdoor", color: "Grey", rating: 4.5, inStock: true },
  { id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", category: "Outdoor", color: "Black", rating: 4.9, inStock: true },
  { id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", category: "Desk", color: "Silver", rating: 4.6, inStock: true },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", category: "Desk", color: "Black", rating: 4.4, inStock: true },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", category: "Desk", color: "Sand", rating: 4.8, inStock: true },
  { id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", category: "Outdoor", color: "Grey", rating: 4.7, inStock: false },
];
const COLORS: Record<string, string> = { Black: "var(--foreground)", Grey: "var(--muted-foreground)", Silver: "var(--surface-3)", Sand: "var(--primary)" };
const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];
const PRICE_MAX = 200;
const money = (n: number, c: string) => `${c}${n % 1 ? n.toFixed(2) : n}`;
const toggle = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

export function HorizontalFilterBar({ title = "Shop all", products = PRODUCTS, colors = COLORS, currency = "$", onFiltersChange, onAdd, theme: themeProp, className }: HorizontalFilterBarProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [cats, setCats] = React.useState<string[]>([]);
  const [cols, setCols] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[number, number]>([0, PRICE_MAX]);
  const [rating, setRating] = React.useState(0);
  const [sale, setSale] = React.useState(false);
  const [inStock, setInStock] = React.useState(false);
  const [sort, setSort] = React.useState<Sort>("featured");
  const [menu, setMenu] = React.useState<MenuId>(null);
  const [added, setAdded] = React.useState<string | null>(null);
  const barRef = React.useRef<HTMLDivElement>(null);
  const categories = React.useMemo(() => [...new Set(products.map((x) => x.category))], [products]);

  React.useEffect(() => {
    onFiltersChange?.({ categories: cats, colors: cols, min: range[0], max: range[1], rating, sale, inStock, sort });
  }, [cats, cols, range, rating, sale, inStock, sort, onFiltersChange]);

  // Close the open menu on Escape or a click outside the bar.
  React.useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onDown = (e: PointerEvent) => !barRef.current?.contains(e.target as Node) && setMenu(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  const pass = (x: FilterBarProduct, skip?: string) =>
    (skip === "cat" || !cats.length || cats.includes(x.category)) &&
    (skip === "col" || !cols.length || cols.includes(x.color)) &&
    x.price >= range[0] &&
    (range[1] >= PRICE_MAX || x.price <= range[1]) &&
    x.rating >= rating &&
    (!sale || !!x.was) &&
    (!inStock || x.inStock);
  const list = products.filter((x) => pass(x)).sort((a, b) => (sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0));
  const priceSet = range[0] > 0 || range[1] < PRICE_MAX;
  const chips = [
    ...cats.map((c) => ({ k: `c-${c}`, label: c, clear: () => setCats((v) => v.filter((x) => x !== c)) })),
    ...cols.map((c) => ({ k: `k-${c}`, label: c, clear: () => setCols((v) => v.filter((x) => x !== c)) })),
    ...(priceSet ? [{ k: "price", label: `${money(range[0], currency)}–${range[1] >= PRICE_MAX ? `${money(PRICE_MAX, currency)}+` : money(range[1], currency)}`, clear: () => setRange([0, PRICE_MAX]) }] : []),
    ...(rating ? [{ k: "rating", label: `${rating}★ & up`, clear: () => setRating(0) }] : []),
    ...(sale ? [{ k: "sale", label: "On sale", clear: () => setSale(false) }] : []),
    ...(inStock ? [{ k: "stock", label: "In stock", clear: () => setInStock(false) }] : []),
  ];
  const clearAll = () => {
    setCats([]);
    setCols([]);
    setRange([0, PRICE_MAX]);
    setRating(0);
    setSale(false);
    setInStock(false);
  };

  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const pill = cn("flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors", focus);
  const pillStyle = (on: boolean) => (on ? { background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg } : { background: "transparent", color: p.title, borderColor: p.line });
  const menuBtn = (id: Exclude<MenuId, null>, label: string, count: number) => (
    <button type="button" aria-expanded={menu === id} aria-controls={`${uid}-${id}`} onClick={() => setMenu((m) => (m === id ? null : id))} className={pill} style={pillStyle(count > 0)}>
      {label}
      {count > 0 && (
        <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-bold" style={{ background: p.accent, color: p.accentText }}>
          {count}
        </span>
      )}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className={cn("transition-transform", menu === id && "rotate-180")}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
  const panel = (id: Exclude<MenuId, null>, children: React.ReactNode, align: "left" | "right" = "left") => (
    <AnimatePresence>
      {menu === id && (
        <motion.div
          id={`${uid}-${id}`}
          role="dialog"
          aria-label={id}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className={cn("absolute top-[calc(100%+8px)] z-30 rounded-xl border p-3  max-sm:inset-x-3 sm:w-[260px]", align === "right" ? "right-0" : "sm:left-0")}
          style={{ background: p.menu, borderColor: p.line }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section aria-labelledby={`${uid}-h`} className={cn("relative w-full px-4 py-10 sm:px-8", className)} style={{ background: p.bg, color: p.title, "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.bg } as React.CSSProperties}>
      <div className="mx-auto max-w-5xl">
        <h2 id={`${uid}-h`} className="m-0 text-[26px] font-semibold tracking-[-0.02em]">
          {title}
        </h2>

        {/* Bar */}
        <div ref={barRef} className="sticky top-0 z-20 -mx-4 mt-5 border-y px-4 py-3 sm:mx-0 sm:rounded-xl sm:border" style={{ background: p.bar, borderColor: p.line }}>
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] sm:overflow-visible" role="toolbar" aria-label="Filters">
              <div className="sm:relative">
                {menuBtn("category", "Category", cats.length)}
                {panel(
                  "category",
                  <ul className="m-0 list-none p-0">
                    {categories.map((c) => {
                      const n = products.filter((x) => x.category === c && pass(x, "cat")).length;
                      return (
                        <li key={c}>
                          <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-[13.5px]" style={{ color: n || cats.includes(c) ? p.title : p.muted }}>
                            <input type="checkbox" checked={cats.includes(c)} onChange={() => setCats((v) => toggle(v, c))} className="h-4 w-4" style={{ accentColor: p.accent }} />
                            <span className="flex-1">{c}</span>
                            <span className="text-[12px] tabular-nums" style={{ color: p.muted }}>
                              {n}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>,
                )}
              </div>
              <div className="sm:relative">
                {menuBtn("price", "Price", priceSet ? 1 : 0)}
                {panel(
                  "price",
                  <div className="px-1 py-1">
                    <p className="m-0 flex justify-between text-[13px] tabular-nums">
                      <span>{money(range[0], currency)}</span>
                      <span>{range[1] >= PRICE_MAX ? `${money(PRICE_MAX, currency)}+` : money(range[1], currency)}</span>
                    </p>
                    {(["min", "max"] as const).map((k, i) => (
                      <label key={k} className="mt-3 block text-[12px]" style={{ color: p.muted }}>
                        {k === "min" ? "Minimum" : "Maximum"}
                        <input
                          type="range"
                          min={0}
                          max={PRICE_MAX}
                          step={10}
                          value={range[i]}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setRange((r) => (i === 0 ? [Math.min(v, r[1] - 10), r[1]] : [r[0], Math.max(v, r[0] + 10)]));
                          }}
                          className="mt-1 w-full"
                          style={{ accentColor: p.accent }}
                        />
                      </label>
                    ))}
                    <div className="mt-3 flex gap-1.5">
                      {[
                        [0, 50],
                        [50, 100],
                        [100, PRICE_MAX],
                      ].map(([a, b]) => (
                        <button key={a} type="button" onClick={() => setRange([a, b])} className={cn("h-8 flex-1 cursor-pointer rounded-lg border text-[12px]", focus)} style={pillStyle(range[0] === a && range[1] === b)}>
                          {b >= PRICE_MAX ? `${money(a, currency)}+` : `${money(a, currency)}–${b}`}
                        </button>
                      ))}
                    </div>
                  </div>,
                )}
              </div>
              <div className="sm:relative">
                {menuBtn("color", "Colour", cols.length)}
                {panel(
                  "color",
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(colors).map(([name, hex]) => {
                      const on = cols.includes(name);
                      const n = products.filter((x) => x.color === name && pass(x, "col")).length;
                      return (
                        <button
                          key={name}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setCols((v) => toggle(v, name))}
                          className={cn("flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-2.5 text-[13px]", focus)}
                          style={{ borderColor: on ? p.title : p.line, background: on ? p.ghost : "transparent", color: p.title }}
                        >
                          <span className="h-4 w-4 rounded-full ring-1 ring-background/20" style={{ background: hex }} aria-hidden="true" />
                          <span className="flex-1 text-left">{name}</span>
                          <span className="text-[11.5px]" style={{ color: p.muted }}>
                            {n}
                          </span>
                        </button>
                      );
                    })}
                  </div>,
                )}
              </div>
              <div className="sm:relative">
                {menuBtn("rating", "Rating", rating ? 1 : 0)}
                {panel(
                  "rating",
                  <div role="radiogroup" aria-label="Minimum rating" className="flex flex-col gap-0.5">
                    {[0, 4.5, 4.7].map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={rating === r}
                        onClick={() => {
                          setRating(r);
                          setMenu(null);
                        }}
                        className={cn("flex cursor-pointer items-center justify-between rounded-lg border-0 px-2.5 py-2 text-left text-[13.5px]", focus)}
                        style={{ background: rating === r ? p.ghost : "transparent", color: p.title }}
                      >
                        {r ? (
                          <span>
                            <span style={{ color: p.star }}>★</span> {r} & up
                          </span>
                        ) : (
                          "Any rating"
                        )}
                        <span className="text-[12px]" style={{ color: p.muted }}>
                          {products.filter((x) => x.rating >= r).length}
                        </span>
                      </button>
                    ))}
                  </div>,
                )}
              </div>
              <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0" style={{ background: p.line }} />
              <button type="button" aria-pressed={sale} onClick={() => setSale((v) => !v)} className={pill} style={pillStyle(sale)}>
                On sale
              </button>
              <button type="button" aria-pressed={inStock} onClick={() => setInStock((v) => !v)} className={pill} style={pillStyle(inStock)}>
                In stock
              </button>
            </div>
            <div className="relative shrink-0">
              <button
                type="button"
                aria-expanded={menu === "sort"}
                aria-controls={`${uid}-sort`}
                onClick={() => setMenu((m) => (m === "sort" ? null : "sort"))}
                className={cn("flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2 text-[13px]", focus)}
                style={{ background: "transparent", color: p.body }}
              >
                <span className="hidden sm:inline">Sort:</span>
                <span style={{ color: p.title }}>{SORTS.find((s) => s.id === sort)!.label}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {panel(
                "sort",
                <div role="listbox" aria-label="Sort by" className="flex flex-col gap-0.5">
                  {SORTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="option"
                      aria-selected={sort === s.id}
                      onClick={() => {
                        setSort(s.id);
                        setMenu(null);
                      }}
                      className={cn("flex cursor-pointer items-center justify-between rounded-lg border-0 px-2.5 py-2 text-left text-[13.5px]", focus)}
                      style={{ background: sort === s.id ? p.ghost : "transparent", color: p.title }}
                    >
                      {s.label}
                      {sort === s.id && <span style={{ color: p.accent }}>✓</span>}
                    </button>
                  ))}
                </div>,
                "right",
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {chips.length > 0 && (
              <motion.div initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-1.5 pt-3">
                  <AnimatePresence initial={false}>
                    {chips.map((c) => (
                      <motion.button
                        key={c.k}
                        layout={!reduce}
                        initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                        type="button"
                        onClick={c.clear}
                        aria-label={`Remove ${c.label}`}
                        className={cn("flex h-7 cursor-pointer items-center gap-1 rounded-full border-0 px-2.5 text-[12px]", focus)}
                        style={{ background: p.ghost, color: p.title }}
                      >
                        {c.label}
                        <span aria-hidden="true" style={{ color: p.muted }}>
                          ×
                        </span>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                  <button type="button" onClick={clearAll} className={cn("ml-1 cursor-pointer rounded border-0 bg-transparent p-0 text-[12px] underline underline-offset-4", focus)} style={{ color: p.muted }}>
                    Clear all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="m-0 mt-5 text-[13px]" style={{ color: p.muted }} aria-live="polite">
          {list.length} of {products.length} products
        </p>

        {list.length ? (
          <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence initial={false}>
              {list.map((x) => (
                <motion.li key={x.id} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                    <img src={x.image} alt={x.name} width={400} height={400} className={cn("h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.04]", !x.inStock && "opacity-50 grayscale")} />
                    {x.was && (
                      <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: p.accent, color: p.accentText }}>
                        −{Math.round((1 - x.price / x.was) * 100)}%
                      </span>
                    )}
                    {!x.inStock && <span className="absolute top-2.5 left-2.5 rounded-full bg-foreground/70 px-2 py-0.5 text-[11px] font-semibold text-background">Sold out</span>}
                    {x.inStock && (
                      <button
                        type="button"
                        onClick={() => {
                          onAdd?.(x);
                          setAdded(x.id);
                          setTimeout(() => setAdded((a) => (a === x.id ? null : a)), 1300);
                        }}
                        aria-label={`Add ${x.name} to cart`}
                        className={cn("absolute right-2.5 bottom-2.5 flex h-9 cursor-pointer items-center justify-center rounded-full border-0 text-[13px] font-semibold  transition-all", added === x.id ? "w-auto px-3" : "w-9", focus)}
                        style={added === x.id ? { background: p.accent, color: p.accentText } : { background: "var(--foreground)", color: "var(--surface-1)" }}
                      >
                        {added === x.id ? "Added ✓" : "+"}
                      </button>
                    )}
                  </div>
                  <p className="m-0 mt-2.5 truncate text-[14px] font-medium">{x.name}</p>
                  <p className="m-0 mt-0.5 flex items-center gap-2 text-[13px]">
                    <span className="font-semibold tabular-nums">{money(x.price, currency)}</span>
                    {x.was && (
                      <span className="line-through" style={{ color: p.muted }}>
                        {money(x.was, currency)}
                      </span>
                    )}
                    <span className="ml-auto text-[12px]" style={{ color: p.muted }}>
                      <span style={{ color: p.star }}>★</span> {x.rating}
                    </span>
                  </p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border px-6 py-14 text-center" style={{ borderColor: p.line }}>
            <p className="m-0 text-[16px] font-semibold">No products match</p>
            <button type="button" onClick={clearAll} className={cn("mt-3 h-9 cursor-pointer rounded-full border-0 px-4 text-[13px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText }}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
