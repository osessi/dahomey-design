"use client";

/**
 * Sticky Add to Cart Bar, from ReactFrame (https://reactframe.com).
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

export interface StickyBarOption {
  id: string;
  label: string;
  /** Added to the base price. */
  extra?: number;
  swatch?: string;
}
export interface StickyBarProduct {
  name: string;
  price: number;
  was?: number;
  rating: number;
  reviews: number;
  images: string[];
  sizes: StickyBarOption[];
  straps: StickyBarOption[];
  details: { title: string; body: string }[];
}
export interface StickyAddToCartBarProps {
  product?: StickyBarProduct;
  currency?: string;
  onAdd?: (item: { size: string; strap: string; qty: number; price: number }) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    bar: "color-mix(in srgb, var(--foreground) 86%, transparent)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 35%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    shadow: "var(--foreground) 70%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    bar: "rgba(255,255,255,0.88)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 32%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    shadow: "var(--foreground) 28%, transparent)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const W = "/demo/blocks/product-detail";
const PRODUCT: StickyBarProduct = {
  name: "Minimal Watch",
  price: 79,
  was: 129,
  rating: 4.7,
  reviews: 318,
  images: ["/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp"],
  sizes: [
    { id: "36", label: "36 mm" },
    { id: "40", label: "40 mm" },
    { id: "44", label: "44 mm", extra: 10 },
  ],
  straps: [
    { id: "black", label: "Black leather", swatch: "var(--foreground)" },
    { id: "tan", label: "Tan leather", swatch: "var(--primary)" },
    { id: "mesh", label: "Steel mesh", swatch: "var(--border)", extra: 20 },
  ],
  details: [
    { title: "Design", body: "A 7 mm matte case with no logo on the dial, sapphire-coated glass and hand-finished indices that stay legible in low light." },
    { title: "Movement", body: "Japanese quartz movement with a three-year battery, accurate to ±15 seconds a month. Water resistant to 50 m, so rain and hand-washing are fine." },
    { title: "Strap", body: "Vegetable-tanned leather that softens within a week, with quick-release pins. Swap to steel mesh or canvas without tools." },
    { title: "Shipping & returns", body: "Free carbon-neutral shipping over $50, delivered in 2–4 business days. Not right? Return it within 60 days, no questions asked." },
  ],
};

const STAR = "m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z";

function money(n: number, c: string) {
  return `${c}${n.toFixed(2)}`;
}

function Qty({ value, onChange, p, small }: { value: number; onChange: (n: number) => void; p: Palette; small?: boolean }) {
  const btn = cn("grid place-items-center rounded-full transition-colors disabled:opacity-30", small ? "size-8" : "size-10");
  return (
    <div className={cn("inline-flex items-center rounded-full border", small ? "h-10 px-0.5" : "h-12 px-1")} style={{ borderColor: p.line }}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity" style={{ color: p.title }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <span className={cn("text-center text-[14px] font-medium tabular-nums", small ? "w-6" : "w-8")} style={{ color: p.title }} aria-live="polite" aria-label={`Quantity ${value}`}>
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 9} aria-label="Increase quantity" style={{ color: p.title }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

function AddButton({ state, onClick, p, label, className }: { state: "idle" | "adding" | "added"; onClick: () => void; p: Palette; label: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={state === "adding"}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      animate={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? p.accentText : p.buttonText }}
      transition={{ duration: 0.25 }}
      className={cn("relative inline-flex items-center justify-center overflow-hidden rounded-full font-semibold whitespace-nowrap", className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={state} initial={reduce ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }} className="inline-flex items-center gap-2">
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
              Added
            </>
          ) : (
            label
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function StickyAddToCartBar({ product = PRODUCT, currency = "$", onAdd, theme: themeProp, className }: StickyAddToCartBarProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [img, setImg] = React.useState(0);
  const [size, setSize] = React.useState(product.sizes[1]?.id ?? product.sizes[0].id);
  const [strap, setStrap] = React.useState(product.straps[0].id);
  const [qty, setQty] = React.useState(1);
  const [state, setState] = React.useState<"idle" | "adding" | "added">("idle");
  const [cart, setCart] = React.useState(0);
  const [open, setOpen] = React.useState<number | null>(0);
  const [showBar, setShowBar] = React.useState(false);
  const [sizeMenu, setSizeMenu] = React.useState(false);
  const ctaRef = React.useRef<HTMLDivElement>(null);
  const optionsRef = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const sizeOpt = product.sizes.find((s) => s.id === size) ?? product.sizes[0];
  const strapOpt = product.straps.find((s) => s.id === strap) ?? product.straps[0];
  const unit = product.price + (sizeOpt.extra ?? 0) + (strapOpt.extra ?? 0);
  const wasUnit = product.was ? product.was + (sizeOpt.extra ?? 0) + (strapOpt.extra ?? 0) : undefined;

  // The bar shows once the main button has scrolled above the viewport. A scroll listener (capture, so inner
  // scrollers count too) instead of IntersectionObserver: a jump straight past the button never crosses a threshold.
  React.useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const cta = ctaRef.current;
      if (!cta) return;
      const gone = cta.getBoundingClientRect().bottom < 0;
      setShowBar(gone);
      if (!gone) setSizeMenu(false);
    };
    const onScroll = () => void (raf ||= requestAnimationFrame(check));
    check();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const add = async () => {
    if (state === "adding") return;
    setState("adding");
    await Promise.all([onAdd?.({ size, strap, qty, price: unit }), new Promise((r) => setTimeout(r, reduce ? 0 : 700))]);
    setCart((c) => c + qty);
    setState("added");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  };
  const pickSize = (id: string) => {
    setSize(id);
    setState("idle");
  };
  const pickStrap = (id: string) => {
    setStrap(id);
    setState("idle");
  };
  const toOptions = () => optionsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });

  const segBtn = (on: boolean) => ({ borderColor: on ? p.title : p.line, background: on ? p.buttonBg : "transparent", color: on ? p.buttonText : p.body });

  return (
    <section className={cn("relative w-full overflow-clip px-4 pt-10 pb-24 sm:px-8 sm:pt-14 sm:pb-28", className)} style={{ background: p.bg, color: p.body }}>
      <div className="mx-auto w-full max-w-[1080px]">
        <div className="mb-6 flex items-center justify-between gap-4 text-[13px]">
          <nav aria-label="Breadcrumb" style={{ color: p.muted }}>
            <a href="#" className="hover:underline">
              Watches
            </a>
            <span className="mx-2">/</span>
            <span style={{ color: p.title }}>{product.name}</span>
          </nav>
          <a href="#" className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5" style={{ borderColor: p.line, color: p.title }} aria-label={`Cart, ${cart} item${cart === 1 ? "" : "s"}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 7h14l-1.3 11.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
            Cart
            <motion.span
              key={cart}
              initial={reduce || !cart ? false : { scale: 1.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-semibold tabular-nums"
              style={{ background: cart ? p.accent : p.ghost, color: cart ? p.accentText : p.muted }}
            >
              {cart}
            </motion.span>
          </a>
        </div>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-12">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={img}
                  src={product.images[img]}
                  alt={`${product.name}, photo ${img + 1}`}
                  width={900}
                  height={900}
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              {product.was ? (
                <span className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ background: p.accent, color: p.accentText }}>
                  −{Math.round((1 - product.price / product.was) * 100)}%
                </span>
              ) : null}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2.5">
              {product.images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={img === i}
                  className="aspect-square overflow-hidden rounded-xl border-2 transition-colors"
                  style={{ background: p.tile, borderColor: img === i ? p.title : "transparent" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                  <img src={src} alt="" width={200} height={200} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Buy box */}
          <div className="min-w-0">
            <h2 className="text-[30px] font-semibold tracking-tight sm:text-[36px]" style={{ color: p.title }}>
              {product.name}
            </h2>
            <div className="mt-2 flex items-center gap-2 text-[13px]">
              <span className="flex gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= Math.round(product.rating) ? p.star : p.line}>
                    <path d={STAR} />
                  </svg>
                ))}
              </span>
              <span style={{ color: p.title }}>{product.rating}</span>
              <span style={{ color: p.muted }}>({product.reviews} reviews)</span>
            </div>
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-[26px] font-semibold tabular-nums" style={{ color: p.title }}>
                {money(unit, currency)}
              </span>
              {wasUnit ? (
                <span className="text-[16px] tabular-nums line-through" style={{ color: p.muted }}>
                  {money(wasUnit, currency)}
                </span>
              ) : null}
            </div>

            <div ref={optionsRef} className="mt-7 space-y-6">
              <div>
                <p id={`${uid}-size`} className="mb-2.5 text-[13px]" style={{ color: p.muted }}>
                  Case size <span style={{ color: p.title }}>{sizeOpt.label}</span>
                </p>
                <div role="radiogroup" aria-labelledby={`${uid}-size`} className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button key={s.id} type="button" role="radio" aria-checked={size === s.id} onClick={() => pickSize(s.id)} className="rounded-full border px-4 py-2 text-[14px] font-medium transition-colors" style={segBtn(size === s.id)}>
                      {s.label}
                      {s.extra ? (
                        <span className="ml-1 opacity-60">
                          +{currency}
                          {s.extra}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p id={`${uid}-strap`} className="mb-2.5 text-[13px]" style={{ color: p.muted }}>
                  Strap <span style={{ color: p.title }}>{strapOpt.label}</span>
                </p>
                <div role="radiogroup" aria-labelledby={`${uid}-strap`} className="flex flex-wrap gap-2.5">
                  {product.straps.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={strap === s.id}
                      aria-label={`${s.label}${s.extra ? `, plus ${currency}${s.extra}` : ""}`}
                      onClick={() => pickStrap(s.id)}
                      className="grid size-10 place-items-center rounded-full border-2 transition-colors"
                      style={{ borderColor: strap === s.id ? p.title : "transparent" }}
                    >
                      <span className="size-7 rounded-full" style={{ background: s.swatch, boxShadow: `inset 0 0 0 1px ${p.line}` }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div ref={ctaRef} className="mt-7 flex gap-3">
              <Qty value={qty} onChange={setQty} p={p} />
              <AddButton state={state} onClick={add} p={p} label={`Add to cart · ${money(unit * qty, currency)}`} className="h-12 flex-1 px-6 text-[15px]" />
            </div>
            <p className="mt-3 flex items-center gap-2 text-[13px]">
              <span className="size-2 rounded-full" style={{ background: p.accent }} />
              In stock · ships tomorrow · free returns for 60 days
            </p>

            <div className="mt-8 border-t" style={{ borderColor: p.line }}>
              {product.details.map((d, i) => {
                const isOpen = open === i;
                return (
                  <div key={d.title} className="border-b" style={{ borderColor: p.line }}>
                    <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`${uid}-d${i}`} className="flex w-full items-center justify-between py-4 text-left text-[15px] font-medium" style={{ color: p.title }}>
                      {d.title}
                      <motion.svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" animate={{ rotate: isOpen ? 45 : 0 }} aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </motion.svg>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div id={`${uid}-d${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }} className="overflow-hidden">
                          <p className="pb-4 text-[14px] leading-relaxed">{d.body}</p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Story: gives the page scroll length, like a real product page */}
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            { k: "7 mm", v: "Case thickness, slimmer than most dress watches." },
            { k: "50 m", v: "Water resistance, fine for rain and the sink." },
            { k: "3 yrs", v: "Battery life, plus a 2-year warranty." },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border p-5" style={{ borderColor: p.line, background: p.card }}>
              <p className="text-[28px] font-semibold tracking-tight" style={{ color: p.title }}>
                {s.k}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed">{s.v}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {product.images.slice(1, 3).map((src, i) => (
            <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.tile }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
              <img src={src} alt="" width={900} height={900} className="h-full w-full object-cover" style={{ objectPosition: i ? "50% 30%" : "50% 55%" }} />
            </div>
          ))}
        </div>
      </div>

      {/* Zero-height sticky rail at the end of the section keeps the bar pinned to the bottom of the viewport. */}
      <div className="pointer-events-none sticky bottom-0 z-20 h-0">
        <AnimatePresence>
          {showBar ? (
            <motion.div
              key="bar"
              role="region"
              aria-label="Quick add to cart"
              initial={reduce ? { opacity: 0 } : { y: "130%" }}
              animate={reduce ? { opacity: 1 } : { y: 0 }}
              exit={reduce ? { opacity: 0 } : { y: "130%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="pointer-events-auto absolute inset-x-0 bottom-3 mx-auto w-[min(100%,960px)] sm:bottom-5"
            >
              <div className="flex items-center gap-3 rounded-xl border p-2 pl-2  sm:gap-4 sm:p-2.5" style={{ background: p.bar, borderColor: p.line, boxShadow: p.shadow }}>
                <button type="button" onClick={toOptions} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`${product.name}, ${sizeOpt.label}, ${strapOpt.label}. Change options`}>
                  <span className="size-11 shrink-0 overflow-hidden rounded-xl sm:size-12" style={{ background: p.tile }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                    <img src={product.images[0]} alt="" width={96} height={96} className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold" style={{ color: p.title }}>
                      {product.name}
                    </span>
                    <span className="block truncate text-[12px]" style={{ color: p.muted }}>
                      <span className="font-medium tabular-nums sm:hidden" style={{ color: p.title }}>
                        {money(unit * qty, currency)} ·{" "}
                      </span>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={`${size}-${strap}`} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="inline-block">
                          {sizeOpt.label}
                          <span className="hidden sm:inline"> · {strapOpt.label}</span>
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </span>
                </button>

                {/* Size switcher (wider screens) */}
                <div className="relative hidden md:block">
                  <button
                    type="button"
                    onClick={() => setSizeMenu((v) => !v)}
                    aria-expanded={sizeMenu}
                    aria-haspopup="listbox"
                    className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-medium"
                    style={{ borderColor: p.line, color: p.title }}
                  >
                    {sizeOpt.label}
                    <motion.svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: sizeMenu ? 180 : 0 }} aria-hidden="true">
                      <path d="m6 15 6-6 6 6" />
                    </motion.svg>
                  </button>
                  <AnimatePresence>
                    {sizeMenu ? (
                      <motion.ul
                        role="listbox"
                        aria-label="Case size"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute bottom-full left-0 mb-2 min-w-[150px] origin-bottom rounded-xl border p-1"
                        style={{ background: p.card, borderColor: p.line, boxShadow: p.shadow }}
                      >
                        <LayoutGroup id={`${uid}-sizes`}>
                          {product.sizes.map((s) => (
                            <li key={s.id}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={size === s.id}
                                onClick={() => (pickSize(s.id), setSizeMenu(false))}
                                className="relative flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px]"
                                style={{ color: p.title }}
                              >
                                {size === s.id ? <motion.span layoutId="size-hl" className="absolute inset-0 rounded-lg" style={{ background: p.ghost }} /> : null}
                                <span className="relative">{s.label}</span>
                                <span className="relative tabular-nums" style={{ color: p.muted }}>
                                  {s.extra ? `+${currency}${s.extra}` : ""}
                                </span>
                              </button>
                            </li>
                          ))}
                        </LayoutGroup>
                      </motion.ul>
                    ) : null}
                  </AnimatePresence>
                </div>
                <div className="hidden lg:block">
                  <Qty value={qty} onChange={setQty} p={p} small />
                </div>
                <div className="hidden text-right sm:block">
                  <span className="block text-[15px] font-semibold tabular-nums" style={{ color: p.title }}>
                    {money(unit * qty, currency)}
                  </span>
                  {wasUnit ? (
                    <span className="block text-[11px] tabular-nums line-through" style={{ color: p.muted }}>
                      {money(wasUnit * qty, currency)}
                    </span>
                  ) : null}
                </div>
                <AddButton state={state} onClick={add} p={p} label="Add to cart" className="h-11 shrink-0 px-5 text-[14px] sm:h-12 sm:px-6" />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default StickyAddToCartBar;
