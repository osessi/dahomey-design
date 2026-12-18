"use client";

/**
 * Wishlist Drawer, from ReactFrame (https://reactframe.com).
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

export interface WishProduct {
  id: string;
  name: string;
  variant: string;
  price: number;
  was?: number;
  image: string;
  stock?: "in" | "low" | "out";
  zoom?: number;
}
export interface WishlistDrawerProps {
  products?: WishProduct[];
  /** Ids saved when the block mounts. */
  defaultSaved?: string[];
  currency?: string;
  shareUrl?: string;
  onChange?: (ids: string[]) => void;
  onMoveToCart?: (items: WishProduct[]) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    panel: "var(--surface-1)",
    card: "var(--surface-2)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    heart: "var(--destructive)",
    amber: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    panel: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    heart: "var(--destructive)",
    amber: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 35%, transparent)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const L = "/demo/blocks/product-list";
const PRODUCTS: WishProduct[] = [
  { id: "watch", name: "Minimal Watch", variant: "Black · 40 mm", price: 79, was: 129, image: "/demo-media/produits/watch.webp", stock: "in", zoom: 1.5 },
  { id: "shoes", name: "Carved Stool", variant: "US 9 · Grey", price: 99, was: 149, image: "/demo-media/produits/stool.webp", stock: "low", zoom: 1.15 },
  { id: "headphones", name: "Headphones", variant: "Matte black", price: 199, image: "/demo-media/produits/headphones.webp", stock: "in" },
  { id: "backpack", name: "Calabash Bowl", variant: "20 L · Black", price: 89, image: "/demo-media/produits/calabash.webp", stock: "out" },
  { id: "earbuds", name: "Wireless Headphones", variant: "Black", price: 129, image: "/demo-media/produits/headphones.webp", stock: "in", zoom: 1.35 },
  { id: "bottle", name: "Clay Jar", variant: "750 ml", price: 39, image: "/demo-media/produits/jar.webp", stock: "in", zoom: 1.4 },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;
const HEART = "M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.5 0 5.4 3.5 4.1 6.8-1.8 4.6-9.3 9.2-9.3 9.2z";
// Fixed burst directions keep server and client renders identical.
const BURST = [0, 60, 120, 180, 240, 300].map((deg) => ({ x: Math.round(Math.cos((deg * Math.PI) / 180) * 18), y: Math.round(Math.sin((deg * Math.PI) / 180) * 18) }));

function HeartButton({ on, onClick, label, p, size = 36 }: { on: boolean; onClick: () => void; label: string; p: Palette; size?: number }) {
  const reduce = useReducedMotion();
  const [burst, setBurst] = React.useState(0);
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={() => {
        if (!on) setBurst((b) => b + 1);
        onClick();
      }}
      whileTap={reduce ? undefined : { scale: 0.85 }}
      className="relative grid place-items-center rounded-full bg-surface-1/90  "
      style={{ width: size, height: size }}
    >
      <motion.svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" animate={reduce ? undefined : { scale: on ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.35 }} aria-hidden="true">
        <path d={HEART} fill={on ? p.heart : "none"} stroke={on ? p.heart : "var(--foreground)"} strokeWidth="2" strokeLinejoin="round" style={{ transition: "fill 150ms, stroke 150ms" }} />
      </motion.svg>
      {!reduce && burst > 0 ? (
        <span key={burst} className="pointer-events-none absolute inset-0" aria-hidden="true">
          {BURST.map((b, i) => (
            <motion.span
              key={i}
              className="absolute top-1/2 left-1/2 size-1.5 rounded-full"
              style={{ background: p.heart, marginLeft: -3, marginTop: -3 }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: b.x, y: b.y, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          ))}
        </span>
      ) : null}
    </motion.button>
  );
}

export function WishlistDrawer({ products = PRODUCTS, defaultSaved = ["watch", "shoes", "backpack"], currency = "$", shareUrl = "https://northline.shop/wishlist/k7x2", onChange, onMoveToCart, theme: themeProp, className }: WishlistDrawerProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [saved, setSaved] = React.useState<string[]>(defaultSaved);
  const [open, setOpen] = React.useState(false);
  const [cart, setCart] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const [alerts, setAlerts] = React.useState(true);
  const openerRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const list = saved.map((id) => products.find((x) => x.id === id)).filter((x): x is WishProduct => !!x);
  const buyable = list.filter((x) => x.stock !== "out");
  const value = list.reduce((s, x) => s + x.price, 0);

  const update = (next: string[]) => {
    setSaved(next);
    onChange?.(next);
  };
  const toggle = (id: string) => update(saved.includes(id) ? saved.filter((x) => x !== id) : [id, ...saved]);
  const move = (items: WishProduct[]) => {
    if (!items.length) return;
    setCart((c) => c + items.length);
    onMoveToCart?.(items);
    update(saved.filter((id) => !items.some((x) => x.id === id)));
  };
  const close = React.useCallback(() => {
    setOpen(false);
    setTimeout(() => openerRef.current?.focus(), 0);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(shareUrl);
    } catch {
      // Clipboard can be blocked (iframes, permissions); the confirmation still shows the link.
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  React.useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);
  React.useEffect(() => () => void (copyTimer.current && clearTimeout(copyTimer.current)), []);

  return (
    <section className={cn("relative min-h-[680px] w-full overflow-hidden", className)} style={{ background: p.bg, color: p.body }}>
      {/* Store page */}
      <div inert={open} className="mx-auto w-full max-w-[1040px] px-4 py-10 sm:px-8 sm:py-12">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium tracking-[0.14em] uppercase" style={{ color: p.muted }}>
              Lagune
            </p>
            <h2 className="mt-1 text-[26px] font-semibold tracking-tight sm:text-[30px]" style={{ color: p.title }}>
              New this week
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border px-3 py-2 text-[13px] sm:inline-flex" style={{ borderColor: p.line, color: p.title }} aria-label={`Cart, ${cart} items`}>
              Cart
              <motion.span
                key={cart}
                initial={reduce || !cart ? false : { scale: 1.6 }}
                animate={{ scale: 1 }}
                className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-semibold tabular-nums"
                style={{ background: cart ? p.accent : p.ghost, color: cart ? p.accentText : p.muted }}
              >
                {cart}
              </motion.span>
            </span>
            <button
              ref={openerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-label={`Wishlist, ${list.length} saved`}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold"
              style={{ background: p.buttonBg, color: p.buttonText }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <path d={HEART} fill={list.length ? p.heart : "none"} stroke={list.length ? p.heart : "currentColor"} strokeWidth="2" strokeLinejoin="round" />
              </svg>
              Wishlist
              <motion.span key={list.length} initial={reduce ? false : { scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }} className="tabular-nums">
                {list.length}
              </motion.span>
            </button>
          </div>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {products.map((it) => {
            const on = saved.includes(it.id);
            return (
              <li key={it.id} className="min-w-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.tile }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                  <img src={it.image} alt={it.name} width={600} height={450} className="h-full w-full object-cover" style={{ transform: `scale(${it.zoom ?? 1})` }} />
                  <span className="absolute top-2.5 right-2.5">
                    <HeartButton on={on} onClick={() => toggle(it.id)} label={`Save ${it.name} to wishlist`} p={p} />
                  </span>
                  {it.was ? (
                    <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: p.accent, color: p.accentText }}>
                      −{Math.round((1 - it.price / it.was) * 100)}%
                    </span>
                  ) : null}
                </div>
                <p className="mt-2.5 truncate text-[14px] font-medium" style={{ color: p.title }}>
                  {it.name}
                </p>
                <p className="mt-0.5 text-[13px] tabular-nums">
                  <span style={{ color: p.title }}>{money(it.price, currency)}</span>
                  {it.was ? (
                    <span className="ml-2 text-[12px] line-through" style={{ color: p.muted }}>
                      {money(it.was, currency)}
                    </span>
                  ) : null}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {open ? (
          <>
            <motion.div key="scrim" className="absolute inset-0 z-20" style={{ background: p.scrim }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden="true" />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-title`}
              initial={reduce ? { opacity: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 40 }}
              className="absolute inset-y-0 right-0 z-30 flex w-full max-w-[420px] flex-col border-l"
              style={{ background: p.panel, borderColor: p.line }}
            >
              <div className="flex items-center justify-between gap-3 border-b px-5 py-4" style={{ borderColor: p.line }}>
                <h3 id={`${uid}-title`} className="flex items-center gap-2 text-[18px] font-semibold" style={{ color: p.title }}>
                  Wishlist
                  <span className="rounded-full px-2 py-0.5 text-[12px] tabular-nums" style={{ background: p.ghost, color: p.body }}>
                    {list.length}
                  </span>
                </h3>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={copy} className="relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full border px-3 text-[13px] font-medium" style={{ borderColor: p.line, color: copied ? p.accent : p.title }}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={copied ? "c" : "s"} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="inline-flex items-center gap-1.5">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          {copied ? <path d="M5 12.5 10 17l9-10" /> : <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />}
                        </svg>
                        {copied ? "Link copied" : "Share"}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                  <button ref={closeRef} type="button" onClick={close} aria-label="Close wishlist" className="grid size-9 place-items-center rounded-full" style={{ background: p.ghost, color: p.title }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {list.length ? (
                    list.map((it) => (
                      <motion.div
                        key={it.id}
                        layout={!reduce}
                        initial={reduce ? false : { opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, x: 60, transition: { duration: 0.22 } }}
                        transition={{ type: "spring", stiffness: 420, damping: 38 }}
                        className="flex gap-3.5 border-b py-3.5 last:border-b-0"
                        style={{ borderColor: p.line }}
                      >
                        <span className="relative size-[84px] shrink-0 overflow-hidden rounded-xl" style={{ background: p.tile }}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                          <img src={it.image} alt="" width={168} height={168} className="h-full w-full object-cover" style={{ transform: `scale(${it.zoom ?? 1})`, filter: it.stock === "out" ? "grayscale(1) opacity(0.6)" : undefined }} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-medium" style={{ color: p.title }}>
                                {it.name}
                              </p>
                              <p className="truncate text-[12px]" style={{ color: p.muted }}>
                                {it.variant}
                              </p>
                            </div>
                            <button type="button" onClick={() => toggle(it.id)} aria-label={`Remove ${it.name} from wishlist`} className="grid size-8 shrink-0 place-items-center rounded-full" style={{ background: p.ghost }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                                <path d={HEART} fill={p.heart} stroke={p.heart} strokeWidth="2" strokeLinejoin="round" />
                              </svg>
                            </button>
                          </div>
                          <p className="mt-1 text-[13px] tabular-nums">
                            <span className="font-semibold" style={{ color: p.title }}>
                              {money(it.price, currency)}
                            </span>
                            {it.was ? (
                              <span className="ml-2 text-[12px] line-through" style={{ color: p.muted }}>
                                {money(it.was, currency)}
                              </span>
                            ) : null}
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                            <span className="text-[12px]" style={{ color: it.stock === "out" ? p.muted : it.stock === "low" ? p.amber : p.accent }}>
                              {it.stock === "out" ? "Out of stock" : it.stock === "low" ? "Only 2 left" : it.was ? `Saved ${money(it.was - it.price, currency)}` : "In stock"}
                            </span>
                            {it.stock === "out" ? (
                              <button type="button" className="rounded-full border px-3 py-1.5 text-[12px] font-medium" style={{ borderColor: p.line, color: p.title }}>
                                Notify me
                              </button>
                            ) : (
                              <button type="button" onClick={() => move([it])} className="rounded-full px-3 py-1.5 text-[12px] font-semibold" style={{ background: p.buttonBg, color: p.buttonText }}>
                                Move to cart
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <motion.div key="empty" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center px-4 py-16 text-center">
                      <span className="grid size-14 place-items-center rounded-full" style={{ background: p.ghost }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                          <path d={HEART} fill="none" stroke={p.title} strokeWidth="1.8" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <p className="mt-4 text-[16px] font-medium" style={{ color: p.title }}>
                        Your wishlist is empty
                      </p>
                      <p className="mt-1 max-w-[260px] text-[13px] leading-relaxed">Tap the heart on any product to save it here for later.</p>
                      <button type="button" onClick={close} className="mt-5 rounded-full px-5 py-2.5 text-[13px] font-semibold" style={{ background: p.buttonBg, color: p.buttonText }}>
                        Keep shopping
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {list.length ? (
                <div className="border-t px-5 pt-4 pb-5" style={{ borderColor: p.line }}>
                  <label className="flex cursor-pointer items-center justify-between gap-3 text-[13px]">
                    <span>
                      <span className="block font-medium" style={{ color: p.title }}>
                        Price drop alerts
                      </span>
                      <span className="block text-[12px]" style={{ color: p.muted }}>
                        Email me when a saved item goes on sale
                      </span>
                    </span>
                    <input type="checkbox" role="switch" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} className="peer sr-only" />
                    <span className="relative h-6 w-10 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2" style={{ background: alerts ? p.accent : p.ghost, ["--tw-ring-color" as string]: p.muted }} aria-hidden="true">
                      <motion.span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-surface-1 shadow" animate={{ x: alerts ? 16 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 34 }} />
                    </span>
                  </label>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-[13px]">
                      {list.length} item{list.length === 1 ? "" : "s"} ·{" "}
                      <span className="font-semibold tabular-nums" style={{ color: p.title }}>
                        {money(value, currency)}
                      </span>
                    </p>
                    <button type="button" disabled={!buyable.length} onClick={() => move(buyable)} className="rounded-full px-5 py-2.5 text-[14px] font-semibold disabled:opacity-40" style={{ background: p.buttonBg, color: p.buttonText }}>
                      Move {buyable.length === list.length || !buyable.length ? "all" : buyable.length} to cart
                    </button>
                  </div>
                </div>
              ) : null}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default WishlistDrawer;
