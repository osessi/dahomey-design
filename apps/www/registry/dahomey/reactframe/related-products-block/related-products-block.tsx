"use client";

/**
 * Related Products Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface RelatedProduct {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviews: number;
  image?: string;
  badge?: string;
}

export interface RelatedProductsBlockProps {
  title?: string;
  tabs?: { id: string; label: string; products: RelatedProduct[] }[];
  currency?: string;
  /** Return a Promise to keep the card button busy until the cart updates. */
  onAddToCart?: (product: RelatedProduct) => void | Promise<void>;
  onToggleWishlist?: (product: RelatedProduct, saved: boolean) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", photo: "var(--foreground)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--destructive)", track: "color-mix(in srgb, var(--foreground) 12%, transparent)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", photo: "var(--surface-2)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", sale: "var(--primary)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const P = (id: string, title: string, price: number, rating: number, reviews: number, image: string, compareAtPrice?: number, badge?: string): RelatedProduct => ({ id, title, price, rating, reviews, image, compareAtPrice, badge });
const TABS = [
  {
    id: "similar",
    label: "Similar items",
    products: [
      P("headphones", "Noise Cancelling Headphones", 199, 4.7, 1320, "/demo-media/produits/headphones.webp", undefined, "New"),
      P("watch", "Minimal Watch", 79, 4.9, 864, "/demo-media/produits/watch.webp", 129),
      P("bottle", "Clay Water Jar", 39, 4.8, 2210, "/demo-media/produits/jar.webp"),
      P("shoes", "Carved Stool", 99, 4.6, 640, "/demo-media/produits/stool.webp", 149),
      P("notebook", "Instant Camera", 24, 4.8, 1980, "/demo-media/produits/camera.webp"),
      P("backpack", "Calabash Bowl", 89, 4.7, 512, "/demo-media/produits/calabash.webp", undefined, "New"),
    ],
  },
  {
    id: "setup",
    label: "Complete the setup",
    products: [
      P("stand", "Laptop", 49, 4.8, 1104, "/demo-media/produits/laptop.webp", 89),
      P("lamp", "LED Potted Plant", 59, 4.6, 388, "/demo-media/produits/plant.webp"),
      P("notebook", "Instant Camera", 24, 4.8, 1980, "/demo-media/produits/camera.webp"),
      P("bottle", "Clay Water Jar", 39, 4.8, 2210, "/demo-media/produits/jar.webp"),
      P("headphones", "Noise Cancelling Headphones", 199, 4.7, 1320, "/demo-media/produits/headphones.webp"),
    ],
  },
];

export function RelatedProductsBlock({ title = "You may also like", tabs = TABS, currency = "$", onAddToCart, onToggleWishlist, theme: themeProp, className }: RelatedProductsBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [tab, setTab] = React.useState(tabs[0]?.id ?? "");
  const [saved, setSaved] = React.useState<Record<string, boolean>>({});
  const [adding, setAdding] = React.useState<string | null>(null);
  const [added, setAdded] = React.useState<Record<string, boolean>>({});
  const [bag, setBag] = React.useState(0);
  const [progress, setProgress] = React.useState({ start: 0, size: 1, atStart: true, atEnd: false });
  const [broken, setBroken] = React.useState<Record<string, boolean>>({});
  const rowRef = React.useRef<HTMLUListElement>(null);
  const scrollAnim = React.useRef<ReturnType<typeof animate> | null>(null);
  const products = tabs.find((t) => t.id === tab)?.products ?? [];

  const measure = React.useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress({ start: max > 0 ? el.scrollLeft / el.scrollWidth : 0, size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1, atStart: el.scrollLeft <= 2, atEnd: el.scrollLeft >= max - 2 });
  }, []);
  React.useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const t = setTimeout(measure, 0);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [tab, measure]);

  const scroll = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    const target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dir * step * (el.clientWidth > 700 ? 2 : 1)));
    scrollAnim.current?.stop();
    if (reduce) el.scrollLeft = target;
    else scrollAnim.current = animate(el.scrollLeft, target, { duration: 0.5, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.scrollLeft = v) });
  };
  const add = async (prod: RelatedProduct) => {
    if (adding) return;
    setAdding(prod.id);
    try {
      await (onAddToCart ? onAddToCart(prod) : new Promise((r) => setTimeout(r, reduce ? 0 : 600)));
      setAdded((a) => ({ ...a, [prod.id]: true }));
      setBag((b) => b + 1);
    } finally {
      setAdding(null);
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const money = (n: number) => `${currency}${n.toFixed(2)}`;
  const arrow = (dir: 1 | -1, disabled: boolean) => (
    <button type="button" onClick={() => scroll(dir)} disabled={disabled} aria-label={dir < 0 ? "Previous products" : "Next products"} className={cn("grid h-10 w-10 cursor-pointer place-items-center rounded-full border bg-transparent transition-opacity disabled:cursor-default disabled:opacity-30", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir < 0 ? "M15 18 9 12l6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }} aria-labelledby={`${uid}-title`}>
      <div className="mx-auto max-w-6xl px-4 py-12 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id={`${uid}-title`} className="m-0 text-[28px] font-semibold tracking-[-0.03em] @[640px]:text-[34px]">
              {title}
            </h2>
            <div role="tablist" aria-label="Recommendation type" className="mt-3 flex gap-1">
              {tabs.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("relative h-8 cursor-pointer rounded-full border-0 bg-transparent px-3.5 text-[13px] font-medium", focus)} style={{ color: tab === t.id ? p.buttonText : p.body, ...ring }}>
                  {tab === t.id && <motion.span layoutId={reduce ? undefined : `${uid}-tab`} className="absolute inset-0 rounded-full" style={{ background: p.buttonBg }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <AnimatePresence initial={false}>
              {bag > 0 && (
                <motion.span key="bag" initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium" style={{ background: `color-mix(in srgb, ${p.accent} 13.3%, transparent)`, color: p.accent }} aria-live="polite">
                  <motion.span key={bag} initial={reduce ? false : { scale: 1.6 }} animate={{ scale: 1 }}>
                    {bag}
                  </motion.span>{" "}
                  in your bag
                </motion.span>
              )}
            </AnimatePresence>
            <div className="hidden gap-2 @[560px]:flex">
              {arrow(-1, progress.atStart)}
              {arrow(1, progress.atEnd)}
            </div>
          </div>
        </div>

        <ul ref={rowRef} onScroll={measure} className="m-0 mt-6 -mx-4 flex snap-x snap-mandatory list-none gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] @[640px]:-mx-8 @[640px]:scroll-px-8 @[640px]:px-8 [&::-webkit-scrollbar]:hidden" aria-label={tabs.find((t) => t.id === tab)?.label}>
          {products.map((prod, i) => {
            const isSaved = !!saved[prod.id];
            const isAdded = !!added[prod.id];
            return (
              <motion.li key={`${tab}-${prod.id}`} className="group w-[72%] shrink-0 snap-start @[480px]:w-[44%] @[760px]:w-[calc((100%-3rem)/4)]" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.05, ease: [0.22, 1, 0.36, 1] }}>
                <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.photo }}>
                  {prod.image && !broken[prod.id] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={prod.image} alt={prod.title} onError={() => setBroken((b) => ({ ...b, [prod.id]: true }))} className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-[48px] font-semibold text-foreground/15">{prod.title[0]}</span>
                  )}
                  {(prod.badge || prod.compareAtPrice) && (
                    <span className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: prod.compareAtPrice ? p.sale : "var(--foreground)", color: "var(--surface-1)" }}>
                      {prod.compareAtPrice ? `−${Math.round((1 - prod.price / prod.compareAtPrice) * 100)}%` : prod.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSaved((s) => ({ ...s, [prod.id]: !isSaved }));
                      onToggleWishlist?.(prod, !isSaved);
                    }}
                    aria-pressed={isSaved}
                    aria-label={`${isSaved ? "Remove" : "Save"} ${prod.title} ${isSaved ? "from" : "to"} wishlist`}
                    className={cn("absolute top-3 right-3 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface-1/90 ", focus)}
                    style={ring}
                  >
                    <motion.svg key={String(isSaved)} width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? "var(--destructive)" : "none"} stroke={isSaved ? "var(--destructive)" : "var(--foreground)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={reduce || !isSaved ? false : { scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }} aria-hidden="true">
                      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                    </motion.svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => add(prod)}
                    disabled={adding === prod.id}
                    className={cn("absolute right-3 bottom-3 left-3 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[13px] font-semibold  transition-all duration-300 @[760px]:translate-y-3 @[760px]:opacity-0 @[760px]:group-focus-within:translate-y-0 @[760px]:group-focus-within:opacity-100 @[760px]:group-hover:translate-y-0 @[760px]:group-hover:opacity-100", focus)}
                    style={{ background: isAdded ? p.accent : "var(--foreground)", color: isAdded ? "var(--foreground)" : "var(--surface-1)", ...ring }}
                  >
                    {adding === prod.id ? (
                      <motion.span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-label="Adding" />
                    ) : isAdded ? (
                      "✓ Added · add another"
                    ) : (
                      "Quick add"
                    )}
                  </button>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <a href="#" className="min-w-0 text-[14px] font-medium no-underline outline-none hover:underline focus-visible:underline" style={{ color: p.title }}>
                    {prod.title}
                  </a>
                  <span className="shrink-0 text-right">
                    <span className="block text-[14px] font-semibold tabular-nums">{money(prod.price)}</span>
                    {prod.compareAtPrice && (
                      <span className="block text-[12px] tabular-nums line-through" style={{ color: p.muted }}>
                        {money(prod.compareAtPrice)}
                      </span>
                    )}
                  </span>
                </div>
                <p className="m-0 mt-1 flex items-center gap-1 text-[12px]" style={{ color: p.muted }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill={p.title} aria-hidden="true">
                    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                  </svg>
                  <span style={{ color: p.title }}>{prod.rating.toFixed(1)}</span> ({prod.reviews.toLocaleString("en-US")})
                </p>
              </motion.li>
            );
          })}
        </ul>

        <div className="mt-4 h-0.5 overflow-hidden rounded-full" style={{ background: p.track }} aria-hidden="true">
          <motion.div className="h-full rounded-full" style={{ background: p.title }} animate={{ width: `${progress.size * 100}%`, marginLeft: `${progress.start * 100}%` }} transition={{ duration: 0.12 }} />
        </div>
      </div>
    </section>
  );
}

export default RelatedProductsBlock;
