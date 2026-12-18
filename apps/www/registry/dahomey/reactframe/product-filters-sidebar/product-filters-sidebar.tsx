"use client";

/**
 * Product Filters Sidebar, from ReactFrame (https://reactframe.com).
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

export interface FilterProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  colors: string[];
  inStock: boolean;
  image?: string;
}

export interface ProductFiltersSidebarProps {
  products?: FilterProduct[];
  currency?: string;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-1)", photo: "var(--foreground)", chip: "color-mix(in srgb, var(--foreground) 8%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--destructive)", track: "color-mix(in srgb, var(--foreground) 12%, transparent)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", photo: "var(--surface-2)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--primary)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const COLOR_HEX: Record<string, string> = { Black: "var(--foreground)", White: "var(--surface-2)", Silver: "var(--border)", Olive: "var(--brand-3)", Stone: "var(--surface-3)", Navy: "var(--primary)" };
const F = (id: string, title: string, category: string, price: number, rating: number, colors: string[], inStock: boolean, image: string, compareAtPrice?: number): FilterProduct => ({ id, title, category, price, rating, colors, inStock, image, compareAtPrice });
const PRODUCTS: FilterProduct[] = [
  F("p1", "Wireless Headphones", "Audio", 129, 4.8, ["Black", "Stone"], true, "/demo-media/produits/headphones.webp"),
  F("p2", "Noise Cancelling Headphones", "Audio", 199, 4.7, ["Black", "Silver"], true, "/demo-media/produits/headphones.webp"),
  F("p3", "Minimal Watch", "Accessories", 79, 4.9, ["Black", "Silver", "Olive"], true, "/demo-media/produits/watch.webp", 129),
  F("p4", "Carved Stool", "Sport", 99, 4.6, ["White", "Black"], true, "/demo-media/produits/stool.webp", 149),
  F("p5", "Clay Water Jar", "Sport", 39, 4.8, ["Black", "Olive", "Navy"], true, "/demo-media/produits/jar.webp"),
  F("p6", "Laptop", "Desk", 49, 4.8, ["Black", "Silver"], true, "/demo-media/produits/laptop.webp", 89),
  F("p7", "LED Potted Plant", "Desk", 59, 4.5, ["Black", "White"], false, "/demo-media/produits/plant.webp"),
  F("p8", "Instant Camera", "Desk", 24, 4.8, ["Black", "Navy"], true, "/demo-media/produits/camera.webp"),
  F("p9", "Calabash Bowl", "Accessories", 89, 4.7, ["Black", "Olive"], true, "/demo-media/produits/calabash.webp"),
  F("p10", "Studio Speaker", "Audio", 89, 4.3, ["White"], false, "/demo-media/produits/headphones.webp", 109),
  F("p11", "Trail Bottle 1L", "Sport", 45, 4.4, ["Olive"], true, "/demo-media/produits/jar.webp"),
  F("p12", "Field Watch", "Accessories", 119, 4.6, ["Olive", "Black"], true, "/demo-media/produits/watch.webp"),
];
const SORTS = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", rating: "Top rated" } as const;

export function ProductFiltersSidebar({ products = PRODUCTS, currency = "$", theme: themeProp, className }: ProductFiltersSidebarProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const maxP = Math.ceil(Math.max(...products.map((x) => x.price)) / 10) * 10;
  const [cats, setCats] = React.useState<string[]>([]);
  const [colors, setColors] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[number, number]>([0, maxP]);
  const [minRating, setMinRating] = React.useState(0);
  const [stockOnly, setStockOnly] = React.useState(false);
  const [saleOnly, setSaleOnly] = React.useState(false);
  const [sort, setSort] = React.useState<keyof typeof SORTS>("featured");
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({ category: true, price: true, color: true, rating: true });
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const categories = Array.from(new Set(products.map((x) => x.category)));
  const allColors = Array.from(new Set(products.flatMap((x) => x.colors)));
  const matches = (x: FilterProduct, skip?: string) =>
    (skip === "cat" || !cats.length || cats.includes(x.category)) &&
    (skip === "color" || !colors.length || x.colors.some((c) => colors.includes(c))) &&
    x.price >= range[0] &&
    x.price <= range[1] &&
    x.rating >= minRating &&
    (!stockOnly || x.inStock) &&
    (!saleOnly || !!x.compareAtPrice);
  const results = products
    .filter((x) => matches(x))
    .sort((a, b) => (sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0));
  const buckets = Array.from({ length: 10 }, (_, i) => products.filter((x) => x.price >= (i * maxP) / 10 && x.price < ((i + 1) * maxP) / 10 + (i === 9 ? 1 : 0)).length);
  const maxBucket = Math.max(...buckets, 1);

  const chips = [
    ...cats.map((c) => ({ key: `c-${c}`, label: c, clear: () => setCats((s) => s.filter((x) => x !== c)) })),
    ...colors.map((c) => ({ key: `k-${c}`, label: c, clear: () => setColors((s) => s.filter((x) => x !== c)) })),
    ...(range[0] > 0 || range[1] < maxP ? [{ key: "price", label: `${currency}${range[0]}–${currency}${range[1]}`, clear: () => setRange([0, maxP]) }] : []),
    ...(minRating ? [{ key: "rating", label: `${minRating}★ & up`, clear: () => setMinRating(0) }] : []),
    ...(stockOnly ? [{ key: "stock", label: "In stock", clear: () => setStockOnly(false) }] : []),
    ...(saleOnly ? [{ key: "sale", label: "On sale", clear: () => setSaleOnly(false) }] : []),
  ];
  const clearAll = () => {
    setCats([]);
    setColors([]);
    setRange([0, maxP]);
    setMinRating(0);
    setStockOnly(false);
    setSaleOnly(false);
  };
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const group = (id: string, title: string, children: React.ReactNode) => (
    <div className="border-b py-4" style={{ borderColor: p.line }}>
      <button type="button" onClick={() => setOpenGroups((g) => ({ ...g, [id]: !g[id] }))} aria-expanded={!!openGroups[id]} aria-controls={`${uid}-${id}`} className={cn("flex w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-[13.5px] font-semibold", focus)} style={{ color: p.title, ...ring }}>
        {title}
        <motion.svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" animate={{ rotate: openGroups[id] ? 180 : 0 }} aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </motion.svg>
      </button>
      <AnimatePresence initial={false}>
        {openGroups[id] && (
          <motion.div key="b" id={`${uid}-${id}`} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const sidebar = (
    <div>
      {group(
        "category",
        "Category",
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {categories.map((c) => {
            const n = products.filter((x) => x.category === c && matches(x, "cat")).length;
            return (
              <li key={c}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-[13.5px] has-[:focus-visible]:ring-2" style={{ color: n ? p.title : p.muted, ...ring }}>
                  <input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(cats, setCats, c)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.title }} />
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
      {group(
        "price",
        "Price",
        <div>
          <div className="flex h-12 items-end gap-[3px]" aria-hidden="true">
            {buckets.map((b, i) => {
              const inside = (i * maxP) / 10 >= range[0] - maxP / 10 + 0.01 && ((i + 1) * maxP) / 10 <= range[1] + maxP / 10 - 0.01;
              return <motion.span key={i} className="flex-1 rounded-t-[3px]" animate={{ height: `${Math.max(6, (b / maxBucket) * 100)}%`, backgroundColor: inside ? p.title : p.track }} transition={{ duration: reduce ? 0 : 0.2 }} />;
            })}
          </div>
          <div className="relative mt-1 h-5">
            <span className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full" style={{ background: p.track }} />
            <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full" style={{ left: `${(range[0] / maxP) * 100}%`, right: `${100 - (range[1] / maxP) * 100}%`, background: p.title }} />
            {[0, 1].map((k) => (
              <input
                key={k}
                type="range"
                min={0}
                max={maxP}
                step={5}
                value={range[k]}
                aria-label={k === 0 ? "Minimum price" : "Maximum price"}
                aria-valuetext={`${currency}${range[k]}`}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setRange((r) => (k === 0 ? [Math.min(v, r[1] - 10), r[1]] : [r[0], Math.max(v, r[0] + 10)]));
                }}
                className="pf-range pointer-events-none absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent"
                style={{ ["--thumb" as string]: p.title, ["--thumb-ring" as string]: p.bg }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[12.5px] tabular-nums" style={{ color: p.body }}>
            <span>
              {currency}
              {range[0]}
            </span>
            <span>
              {currency}
              {range[1]}
            </span>
          </div>
        </div>,
      )}
      {group(
        "color",
        "Color",
        <div className="flex flex-wrap gap-2">
          {allColors.map((c) => {
            const on = colors.includes(c);
            return (
              <button key={c} type="button" onClick={() => toggle(colors, setColors, c)} aria-pressed={on} aria-label={c} title={c} className={cn("grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 p-0", focus)} style={{ boxShadow: on ? `0 0 0 2px ${p.bg}, 0 0 0 4px ${p.title}` : "none", ...ring }}>
                <span className="h-7 w-7 rounded-full border" style={{ background: COLOR_HEX[c] ?? c, borderColor: p.line }} />
              </button>
            );
          })}
        </div>,
      )}
      {group(
        "rating",
        "Rating",
        <div role="radiogroup" aria-label="Minimum rating" className="flex flex-col gap-0.5">
          {[4.5, 4, 0].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-[13.5px] has-[:focus-visible]:ring-2" style={ring}>
              <input type="radio" name={`${uid}-rating`} checked={minRating === r} onChange={() => setMinRating(r)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.title }} />
              {r ? `${r} ★ & up` : "Any rating"}
            </label>
          ))}
        </div>,
      )}
      <div className="flex flex-col gap-3 py-4">
        {[
          { label: "In stock only", on: stockOnly, set: setStockOnly },
          { label: "On sale", on: saleOnly, set: setSaleOnly },
        ].map((s) => (
          <div key={s.label} className="flex items-center justify-between text-[13.5px]">
            <span aria-hidden="true">{s.label}</span>
            <button type="button" role="switch" aria-checked={s.on} aria-label={s.label} onClick={() => s.set(!s.on)} className={cn("relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-0", focus)} style={{ background: s.on ? p.accent : p.track, ...ring }}>
              <motion.span className="absolute top-0.5 h-5 w-5 rounded-full bg-surface-1 shadow" initial={false} animate={{ left: s.on ? 22 : 2 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <style>{`.pf-range::-webkit-slider-thumb{pointer-events:auto;-webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:999px;background:var(--thumb);border:3px solid var(--thumb-ring);box-shadow:var(--foreground) 40%, transparent);cursor:grab}.pf-range::-moz-range-thumb{pointer-events:auto;width:14px;height:14px;border-radius:999px;background:var(--thumb);border:3px solid var(--thumb-ring);cursor:grab}.pf-range::-webkit-slider-runnable-track{background:transparent}.pf-range:focus-visible::-webkit-slider-thumb{outline:2px solid var(--thumb);outline-offset:2px}`}</style>
      <div className="mx-auto max-w-6xl px-4 py-10 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-[28px] font-semibold tracking-[-0.03em] @[640px]:text-[34px]">All products</h2>
            <p className="m-0 mt-1 text-[13.5px] tabular-nums" style={{ color: p.muted }} aria-live="polite">
              {results.length} of {products.length} products
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} className={cn("flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-medium @[860px]:hidden", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filters{chips.length ? ` (${chips.length})` : ""}
            </button>
            <label className="sr-only" htmlFor={`${uid}-sort`}>
              Sort by
            </label>
            <select id={`${uid}-sort`} value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={cn("h-10 cursor-pointer rounded-full border px-4 text-[13px]", focus)} style={{ borderColor: p.line, background: p.bg, color: p.title, ...ring }}>
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 @[860px]:grid-cols-[240px_minmax(0,1fr)]">
          <aside aria-label="Filters" className={cn(mobileOpen ? "block" : "hidden", "rounded-xl border px-4 @[860px]:block @[860px]:rounded-none @[860px]:border-0 @[860px]:px-0")} style={{ borderColor: p.line }}>
            {sidebar}
          </aside>
          <div className="min-w-0">
            <AnimatePresence initial={false}>
              {chips.length > 0 && (
                <motion.div key="chips" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <AnimatePresence initial={false}>
                      {chips.map((c) => (
                        <motion.button key={c.key} type="button" onClick={c.clear} initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.8 }} aria-label={`Remove filter ${c.label}`} className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 text-[12.5px]", focus)} style={{ background: p.chip, color: p.title, ...ring }}>
                          {c.label}
                          <span aria-hidden="true" style={{ color: p.muted }}>
                            ×
                          </span>
                        </motion.button>
                      ))}
                    </AnimatePresence>
                    <button type="button" onClick={clearAll} className={cn("h-8 cursor-pointer border-0 bg-transparent px-2 text-[12.5px] underline-offset-2 hover:underline", focus)} style={{ color: p.body, ...ring }}>
                      Clear all
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {results.length ? (
              <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0 @[1000px]:grid-cols-3">
                {results.map((x, i) => (
                  <motion.li key={x.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: reduce ? 0 : Math.min(i, 8) * 0.03 }} className="min-w-0">
                    <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.photo }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {x.image && <img src={x.image} alt={x.title} className="h-full w-full object-cover" style={{ opacity: x.inStock ? 1 : 0.5 }} />}
                      {x.compareAtPrice && (
                        <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold text-background" style={{ background: p.sale }}>
                          Sale
                        </span>
                      )}
                      {!x.inStock && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-surface-1/90 px-2 py-0.5 text-[11px] font-medium text-foreground">Sold out</span>}
                    </div>
                    <p className="m-0 mt-2.5 truncate text-[13.5px] font-medium">{x.title}</p>
                    <p className="m-0 mt-0.5 flex items-center justify-between text-[13px]">
                      <span className="tabular-nums">
                        {currency}
                        {x.price}
                        {x.compareAtPrice && (
                          <span className="ml-1.5 line-through" style={{ color: p.muted }}>
                            {currency}
                            {x.compareAtPrice}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-1 text-[12px]" style={{ color: p.muted }}>
                        <span className="h-2.5 w-2.5 rounded-full border" style={{ background: COLOR_HEX[x.colors[0]], borderColor: p.line }} />
                        {x.colors.length > 1 && `+${x.colors.length - 1}`}
                      </span>
                    </p>
                  </motion.li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border px-6 py-14 text-center" style={{ borderColor: p.line }}>
                <p className="m-0 text-[15px] font-medium">No products match these filters</p>
                <button type="button" onClick={clearAll} className={cn("mt-3 h-10 cursor-pointer rounded-full border-0 px-5 text-[13px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductFiltersSidebar;
