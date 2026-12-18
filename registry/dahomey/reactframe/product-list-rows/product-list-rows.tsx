"use client";

/**
 * Product List View (Rows), from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface RowProduct {
  id: string;
  name: string;
  /** One line under the name. */
  blurb: string;
  price: number;
  was?: number;
  image: string;
  rating: number;
  reviews: number;
  /** Units left; 0 = sold out. */
  stock: number;
  /** Short facts shown as chips. */
  specs: string[];
  /** Bullet points shown when the row is expanded. */
  details: string[];
}
type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export interface ProductListRowsProps {
  title?: string;
  products?: RowProduct[];
  currency?: string;
  /** Rows with more room, or compact rows that hide chips and blurbs. */
  defaultDensity?: "comfortable" | "compact";
  /** Most products the compare tray holds. */
  maxCompare?: number;
  onAdd?: (product: RowProduct, quantity: number) => void;
  onWishlist?: (product: RowProduct, saved: boolean) => void;
  onCompare?: (products: RowProduct[]) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    card: "var(--surface-2)",
    tile: "var(--foreground)",
    chip: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    accent: "var(--brand-3)",
    warn: "var(--primary)",
    danger: "var(--destructive)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ring: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    field: "var(--surface-1)",
  },
  light: {
    bg: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    card: "var(--background)",
    tile: "var(--surface-2)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    accent: "var(--brand-3)",
    warn: "var(--primary)",
    danger: "var(--destructive)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    field: "var(--surface-1)",
  },
};

const L = "/demo/blocks/product-list";
const PRODUCTS: RowProduct[] = [
  {
    id: "earbuds",
    name: "Wireless Headphones",
    blurb: "Noise cancelling, 32 h with the case.",
    price: 129,
    image: "/demo-media/produits/headphones.webp",
    rating: 4.7,
    reviews: 412,
    stock: 38,
    specs: ["ANC", "32 h battery", "IPX4"],
    details: ["Three noise modes, switch with a long press", "Wireless charging case, USB-C", "Fits come in four tip sizes"],
  },
  {
    id: "watch",
    name: "Minimal Watch",
    blurb: "38 mm steel case, sapphire glass.",
    price: 79,
    was: 129,
    image: "/demo-media/produits/watch.webp",
    rating: 4.8,
    reviews: 268,
    stock: 3,
    specs: ["38 mm", "5 ATM", "Swap straps"],
    details: ["Japanese quartz movement, 3-year battery", "Quick-release 20 mm straps", "Two-year warranty"],
  },
  {
    id: "stand",
    name: "Laptop",
    blurb: "Raises the screen to eye level, folds flat.",
    price: 49,
    was: 89,
    image: "/demo-media/produits/laptop.webp",
    rating: 4.6,
    reviews: 530,
    stock: 120,
    specs: ["Aluminium", "6 heights", "Fits 11–17″"],
    details: ["Holds up to 8 kg", "Silicone pads protect the laptop", "Folds to 9 mm for travel"],
  },
  {
    id: "headphones",
    name: "Studio Headphones",
    blurb: "Closed-back, tuned flat for mixing.",
    price: 199,
    image: "/demo-media/produits/headphones.webp",
    rating: 4.6,
    reviews: 154,
    stock: 0,
    specs: ["40 mm drivers", "Wired + BT", "Fold flat"],
    details: ["Replaceable ear pads and cable", "Comes with a hard case", "Back in stock around Dec 2"],
  },
  {
    id: "bottle",
    name: "Clay Jar",
    blurb: "Cold for 24 h, hot for 12 h.",
    price: 39,
    image: "/demo-media/produits/jar.webp",
    rating: 4.9,
    reviews: 903,
    stock: 64,
    specs: ["750 ml", "Steel", "Leak-proof"],
    details: ["Powder-coated, dishwasher safe", "Fits car cup holders", "Lifetime warranty on the seal"],
  },
  {
    id: "shoes",
    name: "Carved Stool",
    blurb: "Light daily trainer with a rocker sole.",
    price: 99,
    was: 149,
    image: "/demo-media/produits/stool.webp",
    rating: 4.5,
    reviews: 187,
    stock: 7,
    specs: ["8 mm drop", "240 g", "Recycled knit"],
    details: ["Wide fit available in 42–46", "Reflective heel tab", "Free returns on worn pairs within 30 days"],
  },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;
const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "rating", label: "Top rated" },
];

function Stars({ value, color, empty }: { value: number; color: string; empty: string }) {
  const id = React.useId();
  return (
    <span className="relative inline-flex" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width="12" height="12" viewBox="0 0 24 24" className="shrink-0">
            <defs>
              <linearGradient id={`${id}-${i}`}>
                <stop offset={`${fill * 100}%`} stopColor={color} />
                <stop offset={`${fill * 100}%`} stopColor={color} />
              </linearGradient>
            </defs>
            <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill={`url(#${id}-${i})`} />
          </svg>
        );
      })}
    </span>
  );
}

export function ProductListRows({ title = "All products", products = PRODUCTS, currency = "$", defaultDensity = "comfortable", maxCompare = 3, onAdd, onWishlist, onCompare, theme: themeProp, className }: ProductListRowsProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [sort, setSort] = React.useState<SortKey>("featured");
  const [density, setDensity] = React.useState(defaultDensity);
  const [qty, setQty] = React.useState<Record<string, number>>({});
  const [open, setOpen] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState<string[]>([]);
  const [compare, setCompare] = React.useState<string[]>([]);
  const [added, setAdded] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const list = React.useMemo(() => {
    const l = [...products];
    if (sort === "price-asc") l.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l.sort((a, b) => b.price - a.price);
    if (sort === "rating") l.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    return l;
  }, [products, sort]);
  const compact = density === "compact";

  const add = (item: RowProduct) => {
    const n = qty[item.id] ?? 1;
    onAdd?.(item, n);
    setAdded(item.id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(null), 1500);
  };
  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= maxCompare ? c : [...c, id]));
  const focus = `outline-none focus-visible:ring-2 focus-visible:ring-offset-2`;
  const ringStyle = { "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.bg } as React.CSSProperties;

  return (
    <section aria-labelledby={`${uid}-h`} className={cn("relative w-full overflow-clip px-4 py-10 sm:px-8", className)} style={{ background: p.bg, color: p.title, ...ringStyle }}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id={`${uid}-h`} className="m-0 text-[26px] font-semibold tracking-[-0.02em] sm:text-[30px]">
              {title}
            </h2>
            <p className="m-0 mt-1 text-[14px]" style={{ color: p.muted }} aria-live="polite">
              {list.length} products
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={`${uid}-sort`} className="sr-only">
              Sort by
            </label>
            <select
              id={`${uid}-sort`}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className={cn("h-9 cursor-pointer rounded-full border px-3.5 text-[16px] sm:text-[13px]", focus)}
              style={{ background: p.field, borderColor: p.line, color: p.title, colorScheme: theme }}
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <div role="radiogroup" aria-label="Row density" className="flex rounded-full border p-0.5" style={{ borderColor: p.line }}>
              {(["comfortable", "compact"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={density === d}
                  aria-label={d === "comfortable" ? "Comfortable rows" : "Compact rows"}
                  onClick={() => setDensity(d)}
                  className={cn("flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0", focus)}
                  style={{ background: density === d ? p.buttonBg : "transparent", color: density === d ? p.buttonText : p.muted }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                    {d === "comfortable" ? (
                      <>
                        <rect x="0.5" y="1" width="13" height="5" rx="1.2" />
                        <rect x="0.5" y="8" width="13" height="5" rx="1.2" />
                      </>
                    ) : (
                      <>
                        <rect x="0.5" y="1" width="13" height="3" rx="1" />
                        <rect x="0.5" y="5.5" width="13" height="3" rx="1" />
                        <rect x="0.5" y="10" width="13" height="3" rx="1" />
                      </>
                    )}
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>

        <LayoutGroup>
          <ul className="m-0 mt-6 list-none border-t p-0" style={{ borderColor: p.line }}>
            {list.map((item) => {
              const n = qty[item.id] ?? 1;
              const out = item.stock === 0;
              const low = item.stock > 0 && item.stock <= 8;
              const isOpen = open === item.id;
              const inCompare = compare.includes(item.id);
              const isSaved = saved.includes(item.id);
              return (
                <motion.li key={item.id} layout={reduce ? false : "position"} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="border-b" style={{ borderColor: p.line }}>
                  <div className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6", compact ? "py-3" : "py-5")}>
                    <div className={cn("relative shrink-0 overflow-hidden rounded-xl", compact ? "h-16 w-16" : "h-24 w-24 sm:h-32 sm:w-32")} style={{ background: p.tile }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                      <img src={item.image} alt={item.name} width={256} height={256} className={cn("h-full w-full object-contain p-1.5", out && "opacity-50 grayscale")} />
                      {item.was && !compact && (
                        <span className="absolute top-1.5 left-1.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: p.accent, color: "var(--foreground)" }}>
                          −{Math.round((1 - item.price / item.was) * 100)}%
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="m-0 text-[16px] font-semibold">{item.name}</h3>
                      <p className="m-0 mt-0.5 text-[15px] font-semibold tabular-nums sm:hidden">
                        {money(item.price, currency)}
                        {item.was && (
                          <span className="ml-1.5 text-[12.5px] font-normal line-through" style={{ color: p.muted }}>
                            {money(item.was, currency)}
                          </span>
                        )}
                      </p>
                      {!compact && (
                        <p className="m-0 mt-0.5 text-[13.5px]" style={{ color: p.body }}>
                          {item.blurb}
                        </p>
                      )}
                      <p className="m-0 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]" style={{ color: p.muted }}>
                        <Stars value={item.rating} color={p.star} empty={p.line} />
                        <span>
                          {item.rating} ({item.reviews})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: out ? p.danger : low ? p.warn : p.accent }}>{out ? "Sold out" : low ? `Only ${item.stock} left` : "In stock"}</span>
                      </p>
                      {!compact && (
                        <ul className="m-0 mt-2.5 hidden list-none flex-wrap gap-1.5 p-0 sm:flex">
                          {item.specs.map((s) => (
                            <li key={s} className="rounded-full px-2.5 py-1 text-[11.5px]" style={{ background: p.chip, color: p.body }}>
                              {s}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`${uid}-${item.id}-d`}
                          onClick={() => setOpen(isOpen ? null : item.id)}
                          className={cn("cursor-pointer rounded border-0 bg-transparent p-0 underline underline-offset-4", focus)}
                          style={{ color: p.body }}
                        >
                          {isOpen ? "Hide details" : "Details"}
                        </button>
                        <label className="flex cursor-pointer items-center gap-1.5" style={{ color: inCompare ? p.title : p.body }}>
                          <input
                            type="checkbox"
                            checked={inCompare}
                            disabled={!inCompare && compare.length >= maxCompare}
                            onChange={() => toggleCompare(item.id)}
                            className="h-3.5 w-3.5 cursor-pointer disabled:cursor-not-allowed"
                            style={{ accentColor: p.accent }}
                          />
                          Compare
                        </label>
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center gap-1.5 sm:col-span-1 sm:flex-col sm:items-end sm:gap-2">
                      <p className="m-0 hidden text-[17px] font-semibold tabular-nums sm:block">
                        {money(item.price, currency)}
                        {item.was && (
                          <span className="ml-1.5 text-[13px] font-normal line-through" style={{ color: p.muted }}>
                            {money(item.was, currency)}
                          </span>
                        )}
                      </p>
                      <div className="flex w-full items-center gap-1.5 sm:w-auto sm:gap-2">
                        {!out && (
                          <div className="flex items-center rounded-full border" style={{ borderColor: p.line }}>
                            <button
                              type="button"
                              aria-label={`One less ${item.name}`}
                              disabled={n <= 1}
                              onClick={() => setQty((q) => ({ ...q, [item.id]: Math.max(1, n - 1) }))}
                              className={cn("h-9 w-7 cursor-pointer rounded-full border-0 bg-transparent text-[15px] disabled:opacity-30 sm:w-8", focus)}
                              style={{ color: p.title }}
                            >
                              −
                            </button>
                            <span className="w-5 text-center text-[13.5px] tabular-nums" aria-label={`Quantity ${n}`}>
                              {n}
                            </span>
                            <button
                              type="button"
                              aria-label={`One more ${item.name}`}
                              disabled={n >= Math.min(9, item.stock)}
                              onClick={() => setQty((q) => ({ ...q, [item.id]: Math.min(9, item.stock, n + 1) }))}
                              className={cn("h-9 w-7 cursor-pointer rounded-full border-0 bg-transparent text-[15px] disabled:opacity-30 sm:w-8", focus)}
                              style={{ color: p.title }}
                            >
                              +
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => (out ? onWishlist?.(item, true) : add(item))}
                          aria-label={out ? `Notify me when ${item.name} is back` : `Add ${n} ${item.name} to cart`}
                          className={cn("h-9 flex-1 cursor-pointer rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors sm:min-w-[104px] sm:flex-none sm:px-4", focus)}
                          style={
                            out
                              ? { background: "transparent", color: p.title, borderColor: p.line }
                              : added === item.id
                                ? { background: p.accent, color: "var(--foreground)", borderColor: p.accent }
                                : { background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg }
                          }
                        >
                          {out ? "Notify me" : added === item.id ? "Added ✓" : "Add to cart"}
                        </button>
                        <button
                          type="button"
                          aria-pressed={isSaved}
                          aria-label={isSaved ? `Remove ${item.name} from wishlist` : `Save ${item.name}`}
                          onClick={() => {
                            setSaved((s) => (isSaved ? s.filter((x) => x !== item.id) : [...s, item.id]));
                            onWishlist?.(item, !isSaved);
                          }}
                          className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-transparent", focus)}
                          style={{ borderColor: p.line, color: isSaved ? p.danger : p.body }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${uid}-${item.id}-d`}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <ul className="m-0 mb-5 grid list-none grid-cols-1 gap-2 rounded-xl p-4 text-[13.5px] sm:grid-cols-3" style={{ background: p.card, color: p.body }}>
                          {item.details.map((d) => (
                            <li key={d} className="flex gap-2">
                              <span aria-hidden="true" style={{ color: p.accent }}>
                                ✓
                              </span>
                              {d}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ul>
        </LayoutGroup>

        <AnimatePresence>
          {compare.length > 0 && (
            <motion.div
              initial={reduce ? false : { y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? undefined : { y: 80, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="sticky bottom-3 z-10 mx-auto mt-5 flex max-w-xl items-center gap-3 rounded-xl border p-2.5 pl-3 "
              style={{ background: p.card, borderColor: p.line }}
              role="region"
              aria-label="Compare tray"
            >
              <div className="flex -space-x-2">
                {compare.map((id) => {
                  const item = products.find((x) => x.id === id)!;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleCompare(id)}
                      aria-label={`Remove ${item.name} from compare`}
                      className={cn("h-10 w-10 cursor-pointer overflow-hidden rounded-lg border-2 p-0", focus)}
                      style={{ background: p.tile, borderColor: p.card }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                      <img src={item.image} alt="" width={80} height={80} className="h-full w-full object-contain p-0.5" />
                    </button>
                  );
                })}
              </div>
              <p className="m-0 flex-1 text-[13px]" style={{ color: p.body }} aria-live="polite">
                {compare.length < 2 ? "Pick one more to compare" : `${compare.length} of ${maxCompare} selected`}
              </p>
              <button type="button" onClick={() => setCompare([])} className={cn("cursor-pointer rounded border-0 bg-transparent px-2 text-[12.5px] underline underline-offset-4", focus)} style={{ color: p.muted }}>
                Clear
              </button>
              <button
                type="button"
                disabled={compare.length < 2}
                onClick={() => onCompare?.(compare.map((id) => products.find((x) => x.id === id)!))}
                className={cn("h-9 cursor-pointer rounded-full border-0 px-4 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-40", focus)}
                style={{ background: p.buttonBg, color: p.buttonText }}
              >
                Compare
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
