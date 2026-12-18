"use client";

/**
 * Low Stock Urgency Badge, from ReactFrame (https://reactframe.com).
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

export interface StockVariant {
  id: string;
  label: string;
  swatch: string;
  stock: number;
}
export interface UrgencyCard {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  /** Units sold in the last 24 hours, from your analytics. */
  sold24h?: number;
  restock?: string;
  zoom?: number;
}
export interface LowStockUrgencyBadgeProps {
  product?: { name: string; price: number; image: string; variants: StockVariant[] };
  cards?: UrgencyCard[];
  /** Stock at or below this shows the low-stock state. */
  lowAt?: number;
  /** Sold in 24h at or above this shows Selling fast (when stock isn't low). */
  hotAt?: number;
  /** Segments in the stock meter. */
  meterMax?: number;
  currency?: string;
  onAdd?: (variant: StockVariant, qty: number) => void;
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
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    amber: "var(--primary)",
    amberText: "var(--surface-1)",
    red: "var(--destructive)",
    redText: "var(--surface-2)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    seg: "color-mix(in srgb, var(--foreground) 10%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    amber: "var(--primary)",
    amberText: "var(--foreground)",
    red: "var(--destructive)",
    redText: "var(--surface-1)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    seg: "color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const PRODUCT = {
  name: "Minimal Watch",
  price: 79,
  image: "/demo-media/produits/watch.webp",
  variants: [
    { id: "black", label: "Black leather", swatch: "var(--foreground)", stock: 3 },
    { id: "tan", label: "Tan leather", swatch: "var(--primary)", stock: 14 },
    { id: "canvas", label: "Olive canvas", swatch: "var(--primary)", stock: 1 },
    { id: "mesh", label: "Steel mesh", swatch: "var(--border)", stock: 0 },
  ],
};
const L = "/demo/blocks/product-list";
const CARDS: UrgencyCard[] = [
  { id: "shoes", name: "Carved Stool", price: 99, image: "/demo-media/produits/stool.webp", stock: 4, zoom: 1.15 },
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", stock: 40, sold24h: 86, zoom: 1.35 },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", stock: 1 },
  { id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", stock: 0, restock: "Dec 12" },
];

type Level = "out" | "last" | "low" | "hot" | "ok";
function levelOf(stock: number, lowAt: number, sold24h = 0, hotAt = Infinity): Level {
  if (stock <= 0) return "out";
  if (stock === 1) return "last";
  if (stock <= lowAt) return "low";
  if (sold24h >= hotAt) return "hot";
  return "ok";
}

function Badge({ level, stock, sold24h, restock, p, size = "md" }: { level: Level; stock: number; sold24h?: number; restock?: string; p: Palette; size?: "sm" | "md" }) {
  const reduce = useReducedMotion();
  const tone = level === "last" ? { bg: p.red, fg: p.redText } : level === "low" ? { bg: p.amber, fg: p.amberText } : level === "hot" ? { bg: p.accent, fg: p.accentText } : level === "out" ? { bg: "var(--foreground)", fg: "var(--surface-1)" } : { bg: "var(--foreground)", fg: "var(--surface-1)" };
  const text = level === "out" ? (restock ? `Back ${restock}` : "Sold out") : level === "last" ? "Last one!" : level === "low" ? `Only ${stock} left` : level === "hot" ? `${sold24h} sold today` : "In stock";
  return (
    <motion.span
      key={`${level}-${stock}`}
      initial={reduce ? false : { opacity: 0, y: 6, scale: 0.92 }}
      animate={reduce ? { opacity: 1 } : level === "last" ? { opacity: 1, y: 0, scale: 1, rotate: [0, -4, 4, -3, 2, 0] } : { opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.92 }}
      transition={{ duration: level === "last" ? 0.6 : 0.25 }}
      className={cn("inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap", size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-[13px]")}
      style={{ background: tone.bg, color: tone.fg }}
    >
      {level === "low" || level === "last" ? (
        <span className="relative flex size-2" aria-hidden="true">
          {!reduce ? <motion.span className="absolute inset-0 rounded-full" style={{ background: tone.fg }} animate={{ scale: [1, 2.2], opacity: [0.5, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }} /> : null}
          <span className="relative size-2 rounded-full" style={{ background: tone.fg }} />
        </span>
      ) : level === "hot" ? (
        <svg width={size === "sm" ? 11 : 13} height={size === "sm" ? 11 : 13} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.5 2.5c.6 3.2-1.4 4.8-2.9 6.6C8.3 10.7 7 12.4 7 15a5 5 0 0 0 10 0c0-2-.9-3.6-1.8-4.6-.3 1.4-1.1 2.3-2.2 2.6.6-2.9.3-6.3-.5-10.5Z" />
        </svg>
      ) : level === "ok" ? (
        <span className="size-2 rounded-full" style={{ background: p.accent }} aria-hidden="true" />
      ) : level === "out" ? (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      ) : null}
      {text}
    </motion.span>
  );
}

function Meter({ stock, taking, max, level, p }: { stock: number; taking: number; max: number; level: Level; p: Palette }) {
  const reduce = useReducedMotion();
  const color = level === "last" ? p.red : level === "low" ? p.amber : p.accent;
  const shown = Math.min(stock, max);
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: max }, (_, i) => {
        const filled = i < shown;
        const mine = filled && i >= shown - taking;
        return (
          <motion.span
            key={i}
            className="h-2 flex-1 rounded-full"
            initial={false}
            animate={{ background: filled ? color : p.seg, opacity: taking > 0 && filled && !mine ? 0.45 : 1, scaleY: mine && !reduce ? 1.5 : 1 }}
            transition={{ duration: 0.3, delay: reduce ? 0 : i * 0.025 }}
          />
        );
      })}
    </div>
  );
}

export function LowStockUrgencyBadge({ product = PRODUCT, cards = CARDS, lowAt = 5, hotAt = 50, meterMax = 10, currency = "$", onAdd, theme: themeProp, className }: LowStockUrgencyBadgeProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [stocks, setStocks] = React.useState<Record<string, number>>(() => Object.fromEntries(product.variants.map((v) => [v.id, v.stock])));
  const [vid, setVid] = React.useState(product.variants[0].id);
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState<string | null>(null);

  const v = product.variants.find((x) => x.id === vid) ?? product.variants[0];
  const stock = stocks[v.id] ?? 0;
  const level = levelOf(stock, lowAt);
  const take = Math.min(qty, stock);

  const pick = (id: string) => {
    setVid(id);
    setQty(1);
    setAdded(null);
  };
  const add = () => {
    if (!stock) return;
    setStocks((s) => ({ ...s, [v.id]: Math.max(0, (s[v.id] ?? 0) - take) }));
    setAdded(`${take} × ${v.label}`);
    setQty(1);
    onAdd?.(v, take);
  };

  const stockLine =
    level === "out"
      ? "This strap is sold out. We restock every few weeks."
      : level === "last"
        ? "This is the last one in this strap."
        : level === "low"
          ? take > 1
            ? `You’re taking ${take} of the last ${stock}.`
            : `Only ${stock} left in this strap. Order soon.`
          : `In stock · ${stock} available`;

  return (
    <section className={cn("w-full px-4 py-12 sm:px-8 sm:py-16", className)} style={{ background: p.bg, color: p.body }}>
      <div className="mx-auto w-full max-w-[1000px]">
        {/* Featured buy box */}
        <div className="grid gap-6 rounded-xl border p-4 sm:p-5 md:grid-cols-[260px_minmax(0,1fr)] md:gap-8" style={{ borderColor: p.line, background: p.card }}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl md:aspect-square" style={{ background: p.tile }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
            <img src={product.image} alt={product.name} width={900} height={900} className="h-full w-full object-cover" style={{ filter: level === "out" ? "grayscale(1) opacity(0.6)" : undefined, transition: "filter 300ms" }} />
            <span className="absolute top-3 left-3">
              <AnimatePresence mode="wait" initial={false}>
                <Badge key={`${level}-${stock}`} level={level} stock={stock} p={p} />
              </AnimatePresence>
            </span>
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[24px] font-semibold tracking-tight sm:text-[28px]" style={{ color: p.title }}>
                {product.name}
              </h2>
              <span className="text-[18px] font-semibold tabular-nums" style={{ color: p.title }}>
                {currency}
                {product.price.toFixed(2)}
              </span>
            </div>
            <p id={`${uid}-strap`} className="mt-4 mb-2 text-[13px]" style={{ color: p.muted }}>
              Strap <span style={{ color: p.title }}>{v.label}</span>
            </p>
            <div role="radiogroup" aria-labelledby={`${uid}-strap`} className="flex flex-wrap gap-2">
              {product.variants.map((x) => {
                const on = x.id === vid;
                const s = stocks[x.id] ?? 0;
                return (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${x.label}, ${s === 0 ? "sold out" : s === 1 ? "last one" : `${s} left`}`}
                    onClick={() => pick(x.id)}
                    className="inline-flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-[13px] font-medium transition-colors"
                    style={{ borderColor: on ? p.title : p.line, color: s === 0 ? p.muted : p.title }}
                  >
                    <span className="size-5 rounded-full" style={{ background: x.swatch, boxShadow: `inset 0 0 0 1px ${p.line}`, opacity: s === 0 ? 0.4 : 1 }} />
                    <span className={cn(s === 0 && "line-through")}>{x.label}</span>
                    {s > 0 && s <= lowAt ? <span className="size-1.5 rounded-full" style={{ background: s === 1 ? p.red : p.amber }} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <Meter stock={stock} taking={level === "low" || level === "last" ? take : 0} max={meterMax} level={level} p={p} />
              <div className="relative mt-2 h-5 text-[13px]" aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={stockLine}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 truncate"
                    style={{ color: level === "last" ? p.red : level === "low" ? p.amber : level === "out" ? p.muted : p.body }}
                  >
                    {stockLine}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
              <div className="inline-flex h-11 items-center rounded-full border px-1" style={{ borderColor: p.line }}>
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || !stock} aria-label="Decrease quantity" className="grid size-9 place-items-center rounded-full disabled:opacity-30" style={{ color: p.title }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14" />
                  </svg>
                </button>
                <span className="w-7 text-center text-[14px] font-medium tabular-nums" style={{ color: p.title }} aria-live="polite" aria-label={`Quantity ${take}`}>
                  {stock ? take : 0}
                </span>
                <button type="button" onClick={() => setQty((q) => Math.min(stock, q + 1))} disabled={qty >= stock} aria-label="Increase quantity" className="grid size-9 place-items-center rounded-full disabled:opacity-30" style={{ color: p.title }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
              <motion.button
                type="button"
                onClick={add}
                disabled={!stock}
                whileTap={reduce || !stock ? undefined : { scale: 0.97 }}
                className="h-11 min-w-0 flex-1 rounded-full px-5 text-[14px] font-semibold whitespace-nowrap disabled:opacity-40"
                style={{ background: p.buttonBg, color: p.buttonText }}
              >
                {stock ? (
                  <>
                    Add to cart
                    <span className="hidden sm:inline">
                      {" "}
                      · {currency}
                      {(product.price * take).toFixed(2)}
                    </span>
                  </>
                ) : (
                  "Sold out"
                )}
              </motion.button>
            </div>
            <AnimatePresence>
              {added ? (
                <motion.p key={added + stock} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2.5 text-[12px]" style={{ color: p.accent }} role="status">
                  Added {added} to your cart. Items are held for 15 minutes at checkout.
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Badge styles on product cards */}
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {cards.map((c) => {
            const lv = levelOf(c.stock, lowAt, c.sold24h, hotAt);
            return (
              <li key={c.id} className="min-w-0">
                <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                  <img src={c.image} alt={c.name} width={500} height={500} className="h-full w-full object-cover" style={{ transform: `scale(${c.zoom ?? 1})`, filter: lv === "out" ? "grayscale(1) opacity(0.55)" : undefined }} />
                  <span className="absolute top-2 left-2">
                    <Badge level={lv} stock={c.stock} sold24h={c.sold24h} restock={c.restock} p={p} size="sm" />
                  </span>
                </div>
                <p className="mt-2 truncate text-[14px] font-medium" style={{ color: p.title }}>
                  {c.name}
                </p>
                <p className="text-[13px] tabular-nums">
                  {currency}
                  {c.price.toFixed(2)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default LowStockUrgencyBadge;
