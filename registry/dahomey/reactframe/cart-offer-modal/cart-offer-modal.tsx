"use client";

/**
 * Cart Offer Modal, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface OfferProduct {
  id: string;
  title: string;
  price: number;
  image?: string;
}

export interface OfferTier {
  items: number;
  percent: number;
}

export interface CartOfferModalProps {
  added?: OfferProduct;
  picks?: OfferProduct[];
  tiers?: OfferTier[];
  currency?: string;
  onAdd?: (id: string) => void;
  onCheckout?: (value: { items: string[]; total: number }) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 65%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", panel: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 4%, transparent)", photo: "var(--foreground)", scrim: "color-mix(in srgb, var(--foreground) 60%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 65%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", panel: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", photo: "var(--surface-2)", scrim: "color-mix(in srgb, var(--foreground) 40%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const ADDED: OfferProduct = { id: "bottle", title: "Clay Water Jar", price: 39, image: "/demo-media/produits/jar.webp" };
const PICKS: OfferProduct[] = [
  { id: "notebook", title: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp" },
  { id: "stand", title: "Laptop", price: 49, image: "/demo-media/produits/laptop.webp" },
  { id: "watch", title: "Minimal Watch", price: 79, image: "/demo-media/produits/watch.webp" },
  { id: "earbuds", title: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp" },
];
const TIERS: OfferTier[] = [
  { items: 2, percent: 10 },
  { items: 3, percent: 20 },
];

function Money({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${currency}${v.toFixed(2)}`);
  React.useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

export function CartOfferModal({ added = ADDED, picks = PICKS, tiers = TIERS, currency = "$", onAdd, onCheckout, theme: themeProp, className }: CartOfferModalProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState(false);
  const [extra, setExtra] = React.useState<string[]>([]);
  const [justAdded, setJustAdded] = React.useState<string | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const focusOnce = React.useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);

  const items = [added, ...picks.filter((x) => extra.includes(x.id))];
  const count = items.length;
  const subtotal = items.reduce((a, x) => a + x.price, 0);
  const tier = [...tiers].reverse().find((t) => count >= t.items);
  const next = tiers.find((t) => count < t.items);
  const discount = tier ? subtotal * (tier.percent / 100) : 0;
  const total = subtotal - discount;
  const maxItems = tiers[tiers.length - 1].items;
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  const close = React.useCallback(() => {
    setOpen(false);
    setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
  React.useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(null), 1200);
    return () => clearTimeout(t);
  }, [justAdded]);

  const toggle = (id: string) => {
    const on = extra.includes(id);
    setExtra((x) => (on ? x.filter((i) => i !== id) : [...x, id]));
    if (!on) {
      setJustAdded(id);
      onAdd?.(id);
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container relative min-h-[640px] w-full overflow-hidden", className)} style={{ background: p.bg, color: p.title }}>
      {/* Product page behind */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 @[640px]:px-8 @[760px]:grid-cols-2" aria-hidden={open || undefined}>
        <div className="aspect-square overflow-hidden rounded-xl" style={{ background: p.photo }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {added.image && <img src={added.image} alt="" className="h-full w-full object-cover" />}
        </div>
        <div>
          <h2 className="m-0 text-[34px] font-semibold tracking-[-0.03em]">{added.title}</h2>
          <p className="m-0 mt-2 text-[22px] font-semibold tabular-nums">{money(added.price)}</p>
          <p className="m-0 mt-3 text-[14.5px]" style={{ color: p.body }}>
            Mix and match: buy {tiers[0].items}, save {tiers[0].percent}%. Buy {maxItems}, save {tiers[tiers.length - 1].percent}%.
          </p>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => {
              setExtra([]);
              setOpen(true);
            }}
            aria-haspopup="dialog"
            className={cn("mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-full border-0 text-[15px] font-semibold @[760px]:w-auto @[760px]:px-8", focus)}
            style={{ background: p.buttonBg, color: p.buttonText, ...ring }}
          >
            Add to cart
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div key="scrim" className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto px-3 py-6" style={{ background: p.scrim }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-t`}
              className="relative my-auto w-full max-w-[560px] overflow-hidden rounded-xl border p-5  @[480px]:p-6"
              style={{ background: p.panel, borderColor: p.line }}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 24 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
            >
              <button type="button" ref={focusOnce} onClick={close} aria-label="Close" className={cn("absolute top-4 right-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0", focus)} style={{ background: p.line, color: p.title, ...ring }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>

              <div className="flex items-center gap-3 pr-12">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl" style={{ background: p.photo }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {added.image && <img src={added.image} alt="" className="h-full w-full object-cover" />}
                  <motion.span className="absolute right-0.5 bottom-0.5 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-foreground" style={{ background: p.accent }} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16, delay: reduce ? 0 : 0.25 }} aria-hidden="true">
                    ✓
                  </motion.span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-medium" style={{ color: p.accent }}>
                    Added to your cart
                  </span>
                  <span className="block truncate text-[14px] font-medium">{added.title}</span>
                </span>
              </div>

              <div className="mt-5 rounded-xl p-4" style={{ background: p.well }} aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.h2 key={next ? `n${next.items}` : "max"} id={`${uid}-t`} className="m-0 text-[20px] leading-tight font-semibold tracking-[-0.01em]" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                    {next ? (
                      <>
                        Add {next.items - count} more, save <span style={{ color: p.accent }}>{next.percent}%</span> on everything
                      </>
                    ) : (
                      <>
                        🎉 Best deal unlocked: <span style={{ color: p.accent }}>{tier?.percent}% off</span>
                      </>
                    )}
                  </motion.h2>
                </AnimatePresence>
                <div className="relative mt-5 mb-7 h-7">
                  <span className="absolute inset-x-[14px] top-1/2 h-1.5 -translate-y-1/2 rounded-full" style={{ background: p.line }} />
                  <span className="absolute inset-x-[14px] top-1/2 -translate-y-1/2">
                    <motion.span className="block h-1.5 rounded-full" style={{ background: p.accent }} initial={false} animate={{ width: `${Math.min(1, (count - 1) / (maxItems - 1)) * 100}%` }} transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }} />
                  </span>
                  <span className="absolute inset-x-[14px] inset-y-0">
                    {Array.from({ length: maxItems }, (_, i) => {
                      const n = i + 1;
                      const t = tiers.find((x) => x.items === n);
                      const on = count >= n;
                      return (
                        <span key={n} className="absolute top-0 -translate-x-1/2" style={{ left: `${(i / (maxItems - 1)) * 100}%` }}>
                          <motion.span className="relative grid h-7 w-7 place-items-center rounded-full border-2 text-[11px] font-semibold tabular-nums" animate={{ backgroundColor: on ? p.accent : p.panel, borderColor: on ? p.accent : p.line, color: on ? "var(--foreground)" : p.muted, scale: on && !reduce ? [1, 1.2, 1] : 1 }} transition={{ duration: 0.35 }}>
                            {n}
                          </motion.span>
                          <span className="absolute top-8 left-1/2 -translate-x-1/2 text-[11px] font-medium whitespace-nowrap" style={{ color: on ? p.title : p.muted }}>
                            {t ? `−${t.percent}%` : "Item"}
                          </span>
                        </span>
                      );
                    })}
                  </span>
                </div>
              </div>

              <p className="m-0 mt-5 text-[12px] font-medium tracking-[0.08em] uppercase" style={{ color: p.muted }}>
                Pick {next ? `${next.items - count} more` : "more if you like"}
              </p>
              <ul className="m-0 mt-2.5 grid list-none grid-cols-2 gap-2 p-0 @[480px]:grid-cols-4">
                {picks.map((x, i) => {
                  const on = extra.includes(x.id);
                  return (
                    <motion.li key={x.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.15 + i * 0.05 }}>
                      <button type="button" aria-pressed={on} onClick={() => toggle(x.id)} aria-label={`${on ? "Remove" : "Add"} ${x.title}, ${money(x.price)}`} className={cn("group relative block w-full cursor-pointer overflow-hidden rounded-xl border-2 p-0 text-left", focus)} style={{ borderColor: on ? p.accent : "transparent", background: p.well, color: p.title, ...ring }}>
                        <span className="relative block aspect-square overflow-hidden" style={{ background: p.photo }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {x.image && <img src={x.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                          <motion.span className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full text-[15px] leading-none font-semibold shadow" animate={{ backgroundColor: on ? p.accent : "var(--surface-1)", color: "var(--foreground)", rotate: on ? 45 : 0, scale: justAdded === x.id && !reduce ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }} aria-hidden="true">
                            +
                          </motion.span>
                        </span>
                        <span className="block px-2.5 pt-2 pb-2.5">
                          <span className="block truncate text-[12.5px] font-medium">{x.title}</span>
                          <span className="block text-[12px] tabular-nums" style={{ color: p.muted }}>
                            {tier || next ? (
                              <>
                                <span style={{ color: p.title }}>{money(x.price * (1 - (tier?.percent ?? next?.percent ?? 0) / 100))}</span> <span className="line-through">{money(x.price)}</span>
                              </>
                            ) : (
                              money(x.price)
                            )}
                          </span>
                        </span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>

              <div className="mt-5 flex items-end justify-between border-t pt-4" style={{ borderColor: p.line }}>
                <span className="text-[13px]" style={{ color: p.body }}>
                  {count} {count === 1 ? "item" : "items"}
                  <AnimatePresence initial={false}>
                    {discount > 0 && (
                      <motion.span key="save" className="block font-medium" style={{ color: p.accent }} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
                        You save <Money value={discount} currency={currency} reduce={reduce} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="text-right">
                  {discount > 0 && (
                    <span className="block text-[12.5px] tabular-nums line-through" style={{ color: p.muted }}>
                      {money(subtotal)}
                    </span>
                  )}
                  <span className="block text-[24px] font-semibold tracking-[-0.02em] tabular-nums">
                    <Money value={total} currency={currency} reduce={reduce} />
                  </span>
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2 @[480px]:grid-cols-2">
                <button type="button" onClick={close} className={cn("h-12 cursor-pointer rounded-full border bg-transparent text-[14px] font-medium", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                  Keep shopping
                </button>
                <button type="button" onClick={() => onCheckout?.({ items: items.map((x) => x.id), total })} className={cn("h-12 cursor-pointer rounded-full border-0 text-[14px] font-semibold", focus)} style={{ background: p.buttonBg, color: p.buttonText, ...ring }}>
                  Checkout · {money(total)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default CartOfferModal;
