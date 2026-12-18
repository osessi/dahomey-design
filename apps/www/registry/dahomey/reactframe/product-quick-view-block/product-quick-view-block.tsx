"use client";

/**
 * Product Quick View Block, from ReactFrame (https://reactframe.com).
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

export interface QuickViewProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviews: number;
  description: string;
  images: string[];
  colors?: { name: string; hex: string }[];
  sizes?: string[];
}

export interface ProductQuickViewBlockProps {
  title?: string;
  products?: QuickViewProduct[];
  currency?: string;
  /** Return a Promise to keep the dialog button busy until the cart updates. */
  onAddToCart?: (item: { product: QuickViewProduct; color?: string; size?: string; quantity: number }) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", panel: "var(--surface-1)", photo: "var(--foreground)", scrim: "color-mix(in srgb, var(--foreground) 65%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", panel: "var(--surface-1)", photo: "var(--surface-2)", scrim: "color-mix(in srgb, var(--foreground) 45%, transparent)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const PRODUCTS: QuickViewProduct[] = [
  { id: "watch", title: "Minimal Watch", category: "Accessories", price: 79, compareAtPrice: 129, rating: 4.9, reviews: 864, description: "A slim matte-black case on a soft leather strap. Japanese quartz, 3 ATM, and nothing on the dial you don't need.", images: ["/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp", "/demo-media/produits/watch.webp"], colors: [{ name: "Black", hex: "var(--foreground)" }, { name: "Silver", hex: "var(--border)" }, { name: "Olive", hex: "var(--brand-3)" }], sizes: ["36mm", "40mm", "42mm"] },
  { id: "earbuds", title: "Wireless Headphones", category: "Audio", price: 129, rating: 4.8, reviews: 1846, description: "Noise cancelling buds with 8 hours per charge and 30 with the pocket case. IPX4, so rain and runs are fine.", images: ["/demo-media/produits/headphones.webp"], colors: [{ name: "Black", hex: "var(--foreground)" }, { name: "Stone", hex: "var(--surface-3)" }] },
  { id: "shoes", title: "Carved Stool", category: "Running", price: 99, compareAtPrice: 149, rating: 4.6, reviews: 640, description: "Light mesh uppers, a responsive foam midsole and a grippy outsole for road and track.", images: ["/demo-media/produits/stool.webp"], sizes: ["40", "41", "42", "43", "44", "45"] },
  { id: "bottle", title: "Clay Water Jar", category: "Drinkware", price: 39, rating: 4.8, reviews: 2210, description: "Keeps drinks cold for 24 hours or hot for 12. Powder-coated steel with a leak-proof loop cap.", images: ["/demo-media/produits/jar.webp"], sizes: ["500 ml", "750 ml"] },
];

export function ProductQuickViewBlock({ title = "New this week", products = PRODUCTS, currency = "$", onAddToCart, theme: themeProp, className }: ProductQuickViewBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [dir, setDir] = React.useState(1);
  const [img, setImg] = React.useState(0);
  const [color, setColor] = React.useState<string | undefined>();
  const [size, setSize] = React.useState<string | undefined>();
  const [qty, setQty] = React.useState(1);
  const [state, setState] = React.useState<"idle" | "loading" | "added">("idle");
  const triggers = React.useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const focusOnce = React.useCallback((el: HTMLButtonElement | null) => el?.focus({ preventScroll: true }), []);
  const product = openIndex !== null ? products[openIndex] : null;
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  const show = React.useCallback(
    (i: number, d = 1) => {
      const pr = products[i];
      setDir(d);
      setOpenIndex(i);
      setImg(0);
      setColor(pr.colors?.[0]?.name);
      setSize(pr.sizes?.[Math.floor((pr.sizes.length - 1) / 2)]);
      setQty(1);
      setState("idle");
    },
    [products],
  );
  const close = React.useCallback(() => {
    const i = openIndex;
    setOpenIndex(null);
    if (i !== null) setTimeout(() => triggers.current[i]?.focus(), 0);
  }, [openIndex]);

  React.useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, close]);
  React.useEffect(() => {
    if (state !== "added") return;
    const t = setTimeout(() => setState("idle"), 2200);
    return () => clearTimeout(t);
  }, [state]);

  const add = async () => {
    if (!product || state === "loading") return;
    setState("loading");
    try {
      await (onAddToCart ? onAddToCart({ product, color, size, quantity: qty }) : new Promise((r) => setTimeout(r, reduce ? 0 : 650)));
      setState("added");
    } catch {
      setState("idle");
    }
  };
  const step = (d: 1 | -1) => openIndex !== null && show((openIndex + d + products.length) % products.length, d);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.panel } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container relative w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 py-12 @[640px]:px-8">
        <h2 className="m-0 text-[28px] font-semibold tracking-[-0.03em] @[640px]:text-[34px]">{title}</h2>
        <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-4 p-0 @[860px]:grid-cols-4">
          {products.map((pr, i) => (
            <li key={pr.id} className="group min-w-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl" style={{ background: p.photo }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pr.images[0]} alt={pr.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {pr.compareAtPrice && (
                  <span className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-background" style={{ background: p.sale }}>
                    −{Math.round((1 - pr.price / pr.compareAtPrice) * 100)}%
                  </span>
                )}
                <button
                  ref={(el) => {
                    triggers.current[i] = el;
                  }}
                  type="button"
                  onClick={() => show(i)}
                  aria-haspopup="dialog"
                  className={cn("absolute right-3 bottom-3 left-3 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-surface-1/95 text-[13px] font-semibold text-foreground   transition-all duration-300 @[860px]:translate-y-3 @[860px]:opacity-0 @[860px]:group-focus-within:translate-y-0 @[860px]:group-focus-within:opacity-100 @[860px]:group-hover:translate-y-0 @[860px]:group-hover:opacity-100", focus)}
                  style={ring}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  Quick view
                </button>
              </div>
              <p className="m-0 mt-3 text-[12px]" style={{ color: p.muted }}>
                {pr.category}
              </p>
              <div className="mt-0.5 flex items-baseline justify-between gap-2">
                <span className="truncate text-[14px] font-medium">{pr.title}</span>
                <span className="shrink-0 text-[14px] font-semibold tabular-nums">{money(pr.price)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {product && (
          <motion.div key="scrim" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto px-3 py-4 @[640px]:py-6" style={{ background: p.scrim }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-t`}
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="relative my-auto w-full max-w-[860px] overflow-hidden rounded-xl border "
              style={{ background: p.panel, borderColor: p.line, color: p.title }}
            >
              <div className="absolute top-3 right-3 z-10 flex gap-1.5">
                <button type="button" onClick={() => step(-1)} aria-label="Previous product" className={cn("grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface-1/90 text-foreground shadow", focus)} style={ring}>
                  ‹
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next product" className={cn("grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface-1/90 text-foreground shadow", focus)} style={ring}>
                  ›
                </button>
                <button type="button" ref={focusOnce} onClick={close} aria-label="Close quick view" className={cn("grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface-1/90 text-foreground shadow", focus)} style={ring}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div key={product.id} initial={reduce ? false : { opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: dir * -40 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="grid grid-cols-1 @[640px]:grid-cols-2">
                  <div className="p-3 pb-0 @[640px]:p-3">
                    <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.photo }}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.img key={product.images[img]} src={product.images[img]} alt={`${product.title}, image ${img + 1} of ${product.images.length}`} className="absolute inset-0 h-full w-full object-cover" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.25 }} />
                      </AnimatePresence>
                    </div>
                    {product.images.length > 1 && (
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {product.images.map((src, i) => (
                          <button key={src} type="button" onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`} aria-pressed={img === i} className={cn("aspect-square cursor-pointer overflow-hidden rounded-xl border-2 p-0", focus)} style={{ borderColor: img === i ? p.title : "transparent", background: p.photo, ...ring }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt="" className="h-full w-full object-cover" style={{ opacity: img === i ? 1 : 0.6 }} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col p-6 @[640px]:pt-14">
                    <p className="m-0 text-[12px]" style={{ color: p.muted }}>
                      {product.category}
                    </p>
                    <h3 id={`${uid}-t`} className="m-0 mt-1 text-[26px] font-semibold tracking-[-0.02em]">
                      {product.title}
                    </h3>
                    <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[12.5px]" style={{ color: p.muted }}>
                      <span style={{ color: p.title }}>★ {product.rating.toFixed(1)}</span> · {product.reviews.toLocaleString("en-US")} reviews
                    </p>
                    <p className="m-0 mt-3 flex items-baseline gap-2">
                      <span className="text-[22px] font-semibold tabular-nums">{money(product.price)}</span>
                      {product.compareAtPrice && (
                        <span className="text-[14px] tabular-nums line-through" style={{ color: p.muted }}>
                          {money(product.compareAtPrice)}
                        </span>
                      )}
                    </p>
                    <p className="m-0 mt-3 text-[14px] leading-relaxed" style={{ color: p.body }}>
                      {product.description}
                    </p>
                    {product.colors && (
                      <fieldset className="m-0 mt-5 border-0 p-0">
                        <legend className="p-0 text-[12.5px]" style={{ color: p.muted }}>
                          Color: <span style={{ color: p.title }}>{color}</span>
                        </legend>
                        <div className="mt-2 flex gap-2">
                          {product.colors.map((c) => (
                            <label key={c.name} className="cursor-pointer rounded-full p-0.5 has-[:focus-visible]:ring-2" style={{ boxShadow: color === c.name ? `0 0 0 2px ${p.title}` : "none", ...ring }}>
                              <input type="radio" name={`${uid}-color`} checked={color === c.name} onChange={() => setColor(c.name)} className="sr-only" aria-label={c.name} />
                              <span className="block h-7 w-7 rounded-full border" style={{ background: c.hex, borderColor: p.line }} />
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    {product.sizes && (
                      <fieldset className="m-0 mt-4 border-0 p-0">
                        <legend className="p-0 text-[12.5px]" style={{ color: p.muted }}>
                          Size: <span style={{ color: p.title }}>{size}</span>
                        </legend>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {product.sizes.map((s) => (
                            <label key={s} className="cursor-pointer has-[:focus-visible]:ring-2" style={ring}>
                              <input type="radio" name={`${uid}-size`} checked={size === s} onChange={() => setSize(s)} className="sr-only" />
                              <span className="flex h-9 min-w-[48px] items-center justify-center rounded-full border px-3 text-[12.5px] transition-colors" style={{ borderColor: size === s ? p.title : p.line, background: size === s ? p.buttonBg : "transparent", color: size === s ? p.buttonText : p.title }}>
                                {s}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <div className="mt-6 flex gap-2">
                      <div className="flex h-12 items-center rounded-full border" style={{ borderColor: p.line }}>
                        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className={cn("grid h-12 w-10 cursor-pointer place-items-center rounded-l-full border-0 bg-transparent text-[17px] disabled:opacity-30", focus)} style={{ color: p.title, ...ring }}>
                          −
                        </button>
                        <span className="w-6 text-center text-[14px] tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Increase quantity" className={cn("grid h-12 w-10 cursor-pointer place-items-center rounded-r-full border-0 bg-transparent text-[17px]", focus)} style={{ color: p.title, ...ring }}>
                          +
                        </button>
                      </div>
                      <button type="button" onClick={add} aria-live="polite" className={cn("flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[14px] font-semibold", focus)} style={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? "var(--foreground)" : p.buttonText, transition: "background-color .25s", ...ring }}>
                        {state === "loading" ? <motion.span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-label="Adding" /> : state === "added" ? "✓ Added to cart" : `Add to cart · ${money(product.price * qty)}`}
                      </button>
                    </div>
                    <a href="#" className={cn("mt-4 w-fit text-[13px] underline-offset-4 hover:underline", focus)} style={{ color: p.body, ...ring }}>
                      View full details →
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default ProductQuickViewBlock;
