"use client";

/**
 * Tabbed Product List, from ReactFrame (https://reactframe.com).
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

export interface TabbedProduct {
  id: string;
  name: string;
  price: number;
  was?: number;
  image: string;
  rating: number;
  reviews: number;
  sold: number;
  /** Days since it was added to the store. */
  addedDays: number;
}
type TabId = "best" | "new" | "sale" | "rated";

export interface TabbedProductListProps {
  title?: string;
  products?: TabbedProduct[];
  defaultTab?: TabId;
  /** How many products show before "Show more". */
  initial?: number;
  currency?: string;
  onAdd?: (product: TabbedProduct) => void;
  onWishlist?: (product: TabbedProduct, saved: boolean) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", tile: "var(--foreground)", accent: "var(--brand-3)", accentText: "var(--surface-1)", star: "var(--primary)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", tile: "var(--surface-2)", accent: "var(--brand-3)", accentText: "var(--surface-1)", star: "var(--primary)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};

const L = "/demo/blocks/product-list";
const PRODUCTS: TabbedProduct[] = [
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", rating: 4.7, reviews: 412, sold: 1840, addedDays: 64 },
  { id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", rating: 4.8, reviews: 268, sold: 1210, addedDays: 120 },
  { id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", rating: 4.6, reviews: 530, sold: 2030, addedDays: 210 },
  { id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", rating: 4.5, reviews: 187, sold: 640, addedDays: 9 },
  { id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", rating: 4.9, reviews: 903, sold: 2890, addedDays: 300 },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", rating: 4.8, reviews: 341, sold: 1520, addedDays: 2 },
  { id: "headphones", name: "Studio Headphones", price: 199, image: "/demo-media/produits/headphones.webp", rating: 4.6, reviews: 154, sold: 420, addedDays: 5 },
  { id: "lamp", name: "Potted Plant", price: 59, was: 75, image: "/demo-media/produits/plant.webp", rating: 4.4, reviews: 96, sold: 310, addedDays: 14 },
  { id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", rating: 4.7, reviews: 219, sold: 870, addedDays: 3 },
];

const TABS: { id: TabId; label: string; pick: (list: TabbedProduct[]) => TabbedProduct[] }[] = [
  { id: "best", label: "Best sellers", pick: (l) => [...l].sort((a, b) => b.sold - a.sold) },
  { id: "new", label: "New arrivals", pick: (l) => l.filter((x) => x.addedDays <= 30).sort((a, b) => a.addedDays - b.addedDays) },
  { id: "sale", label: "On sale", pick: (l) => l.filter((x) => x.was).sort((a, b) => (b.was! - b.price) / b.was! - (a.was! - a.price) / a.was!) },
  { id: "rated", label: "Top rated", pick: (l) => [...l].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews) },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;
const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));
const ago = (d: number) => (d <= 1 ? "Added today" : d < 7 ? `Added ${d} days ago` : d < 14 ? "Added last week" : `Added ${Math.round(d / 7)} weeks ago`);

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

export function TabbedProductList({ title = "Shop the range", products = PRODUCTS, defaultTab = "best", initial = 4, currency = "$", onAdd, onWishlist, theme: themeProp, className }: TabbedProductListProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [tab, setTab] = React.useState<TabId>(defaultTab);
  const [expanded, setExpanded] = React.useState(false);
  const [added, setAdded] = React.useState<string[]>([]);
  const [saved, setSaved] = React.useState<string[]>(["bottle"]);
  const lists = React.useMemo(() => Object.fromEntries(TABS.map((t) => [t.id, t.pick(products)])) as Record<TabId, TabbedProduct[]>, [products]);
  const list = lists[tab];
  const visible = expanded ? list : list.slice(0, initial);

  const choose = (id: TabId, focus = false) => {
    setTab(id);
    setExpanded(false);
    if (focus) tabRefs.current[TABS.findIndex((t) => t.id === id)]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const to = e.key === "ArrowRight" ? (i + 1) % TABS.length : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    choose(TABS[to].id, true);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full py-12", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <h2 className="m-0 text-[28px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[34px]">{title}</h2>
          <a href="#" onClick={(e) => e.preventDefault()} className={cn("rounded text-[13.5px] font-medium underline-offset-4 hover:underline", focus)} style={{ color: p.body, ...ring }}>
            View all products →
          </a>
        </div>

        {/* Tabs */}
        <div className="mt-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div role="tablist" aria-label="Product lists" className="flex min-w-max gap-1 border-b" style={{ borderColor: p.line }}>
            {TABS.map((t, i) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${t.id}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => choose(t.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="relative flex h-12 cursor-pointer items-center gap-2 border-0 bg-transparent px-3 text-[14px] font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-inset @[640px]:px-4"
                  style={{ color: on ? p.title : p.muted, ["--tw-ring-color" as string]: p.ring }}
                >
                  {t.label}
                  <span className="rounded-full px-1.5 py-px text-[11px] tabular-nums" style={{ background: on ? p.title : p.line, color: on ? p.bg : p.body }}>
                    {lists[t.id].length}
                  </span>
                  {on && <motion.span layoutId={`${uid}-tab`} className="absolute inset-x-2 -bottom-px h-[2px] rounded-full" style={{ background: p.title }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38 }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`} className="mt-6">
          <p className="sr-only" aria-live="polite">
            {TABS.find((t) => t.id === tab)?.label}: showing {visible.length} of {list.length}
          </p>
          <LayoutGroup id={uid}>
            <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-7 p-0 @[760px]:grid-cols-4 @[760px]:gap-x-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((x, i) => {
                  const isAdded = added.includes(x.id);
                  const isSaved = saved.includes(x.id);
                  const off = x.was ? Math.round((1 - x.price / x.was) * 100) : 0;
                  return (
                    <motion.li
                      key={x.id}
                      layout={reduce ? false : "position"}
                      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 260, damping: 30, delay: reduce ? 0 : Math.min(i, 8) * 0.035 }}
                      className="group min-w-0"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden rounded-xl" style={{ background: p.tile }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={x.image} alt={x.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                        {/* Per-tab badge */}
                        <span className="absolute top-3 left-3">
                          {tab === "best" && (
                            <span className="grid h-7 min-w-7 place-items-center rounded-full px-2 font-mono text-[12px] font-bold" style={{ background: "var(--foreground)", color: "var(--surface-1)" }}>
                              #{list.indexOf(x) + 1}
                            </span>
                          )}
                          {tab === "new" && (
                            <span className="rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] uppercase" style={{ background: "var(--foreground)", color: "var(--surface-1)" }}>
                              New
                            </span>
                          )}
                          {tab === "sale" && off > 0 && (
                            <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: p.accent, color: p.accentText }}>
                              −{off}%
                            </span>
                          )}
                        </span>
                        <motion.button
                          type="button"
                          aria-label={isSaved ? `Remove ${x.name} from wishlist` : `Save ${x.name} to wishlist`}
                          aria-pressed={isSaved}
                          onClick={() => {
                            setSaved((s) => (isSaved ? s.filter((y) => y !== x.id) : [...s, x.id]));
                            onWishlist?.(x, !isSaved);
                          }}
                          whileTap={reduce ? undefined : { scale: 0.85 }}
                          className="absolute top-3 right-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 outline-none focus-visible:ring-2"
                          style={{ background: "rgba(255,255,255,0.85)", color: isSaved ? "var(--destructive)" : "var(--foreground)", ["--tw-ring-color" as string]: "var(--foreground)" }}
                        >
                          <motion.svg key={String(isSaved)} width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" initial={reduce || !isSaved ? false : { scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 14 }}>
                            <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />
                          </motion.svg>
                        </motion.button>
                        {/* Quick add slides up on hover; always visible on touch screens */}
                        <div className="absolute inset-x-3 bottom-3 translate-y-[calc(100%+12px)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:translate-y-0 group-hover:translate-y-0 [@media(hover:none)]:translate-y-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isAdded) return;
                              setAdded((a) => [...a, x.id]);
                              onAdd?.(x);
                            }}
                            aria-label={isAdded ? `${x.name} added to cart` : `Add ${x.name} to cart`}
                            className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 text-[13px] font-semibold outline-none focus-visible:ring-2"
                            style={{ background: isAdded ? p.accent : "var(--foreground)", color: isAdded ? p.accentText : "var(--surface-1)", ["--tw-ring-color" as string]: "var(--surface-1)" }}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span key={String(isAdded)} className="flex items-center gap-2" initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? undefined : { y: -10, opacity: 0 }} transition={{ duration: 0.16 }}>
                                {isAdded ? (
                                  <>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="m5 12 5 5 9-10" />
                                    </svg>
                                    Added
                                  </>
                                ) : (
                                  <>Quick add · {money(x.price, currency)}</>
                                )}
                              </motion.span>
                            </AnimatePresence>
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 px-0.5">
                        <p className="m-0 truncate text-[14.5px] font-medium">{x.name}</p>
                        <p className="m-0 mt-1 text-[14px] tabular-nums">
                          {money(x.price, currency)}
                          {x.was && (
                            <s className="ml-1.5 text-[13px]" style={{ color: p.muted }}>
                              {money(x.was, currency)}
                            </s>
                          )}
                        </p>
                        {/* Per-tab detail line */}
                        <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[12.5px]" style={{ color: p.body }}>
                          {tab === "best" && <>{compact(x.sold)} sold this year</>}
                          {tab === "new" && <>{ago(x.addedDays)}</>}
                          {tab === "sale" && x.was && (
                            <span style={{ color: p.accent }}>
                              You save {money(x.was - x.price, currency)}
                            </span>
                          )}
                          {tab === "rated" && (
                            <>
                              <Stars value={x.rating} color={p.star} empty={p.line} />
                              <span className="tabular-nums">
                                {x.rating.toFixed(1)} · {x.reviews} reviews
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </LayoutGroup>

          {list.length > initial && (
            <div className="mt-8 flex flex-col items-center gap-3">
              <span className="text-[12.5px] tabular-nums" style={{ color: p.muted }}>
                Showing {visible.length} of {list.length}
              </span>
              <span className="h-[3px] w-40 overflow-hidden rounded-full" style={{ background: p.line }} aria-hidden="true">
                <motion.span className="block h-full rounded-full" style={{ background: p.title }} initial={false} animate={{ width: `${(visible.length / list.length) * 100}%` }} transition={{ duration: reduce ? 0 : 0.4 }} />
              </span>
              <button type="button" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded} aria-controls={`${uid}-panel`} className={cn("mt-1 h-11 cursor-pointer rounded-full border bg-transparent px-6 text-[14px] font-medium", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                {expanded ? "Show less" : `Show ${list.length - initial} more`}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
