"use client";

/**
 * Product Highlight Block, from ReactFrame (https://reactframe.com).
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

export interface HighlightFeature {
  title: string;
  body: string;
  /** Hotspot position over the image, in percent. */
  x: number;
  y: number;
}

export interface ProductHighlightBlockProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  price?: number;
  compareAtPrice?: number;
  rating?: number;
  reviewCount?: number;
  image?: string;
  features?: HighlightFeature[];
  stats?: { value: string; label: string }[];
  addOn?: { label: string; price: number };
  currency?: string;
  /** Return a Promise to keep the button in its loading state until the cart updates. */
  onAddToCart?: (item: { title: string; total: number; addOn: boolean }) => void | Promise<void>;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-2)", photo: "var(--foreground)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--surface-2)", photo: "var(--surface-2)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", accent: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const FEATURES: HighlightFeature[] = [
  { title: "Active noise cancelling", body: "Three microphones per bud cancel trains, traffic and open-plan chatter.", x: 20, y: 58 },
  { title: "30 hours with the case", body: "Drop them in for a top-up: the pocket case holds three full charges.", x: 50, y: 41 },
  { title: "Sweat and rain resistant", body: "IPX4 rated, with a secure fit that stays put on a run.", x: 80, y: 60 },
];
const STATS = [
  { value: "8h", label: "Per charge" },
  { value: "5 min", label: "= 1h listening" },
  { value: "4.8 g", label: "Per bud" },
];

export function ProductHighlightBlock({
  eyebrow = "Product of the month",
  title = "Wireless Headphones",
  description = "Small enough to forget, quiet enough to focus. Noise cancelling, 30 hours with the case and a fit that stays put.",
  price = 129,
  compareAtPrice,
  rating = 4.8,
  reviewCount = 1846,
  image = "/demo-media/produits/headphones.webp",
  features = FEATURES,
  stats = STATS,
  addOn = { label: "Add a silicone case cover", price: 15 },
  currency = "$",
  onAddToCart,
  theme: themeProp,
  className,
}: ProductHighlightBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [active, setActive] = React.useState(0);
  const [withAddOn, setWithAddOn] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "loading" | "added">("idle");
  const [imgOk, setImgOk] = React.useState(true);
  const total = price + (withAddOn ? addOn.price : 0);
  const money = (n: number) => `${currency}${n.toFixed(2)}`;

  React.useEffect(() => {
    if (state !== "added") return;
    const t = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  const add = async () => {
    if (state === "loading") return;
    setState("loading");
    try {
      await (onAddToCart ? onAddToCart({ title, total, addOn: withAddOn }) : new Promise((r) => setTimeout(r, reduce ? 0 : 700)));
      setState("added");
    } catch {
      setState("idle");
    }
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }} aria-labelledby={`${uid}-title`}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 @[860px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @[860px]:gap-12 @[640px]:px-8">
        {/* Image with hotspots */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl" style={{ background: p.photo }}>
          {imgOk ? (
            <motion.img src={image} alt={title} onError={() => setImgOk(false)} className="absolute inset-0 h-full w-full object-cover" initial={reduce ? false : { scale: 1.04, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[64px] font-semibold text-foreground/15">{title[0]}</span>
          )}
          {features.map((f, i) => {
            const on = i === active;
            return (
              <button
                key={f.title}
                type="button"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                aria-label={`Feature ${i + 1}: ${f.title}`}
                aria-pressed={on}
                className={cn("absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 p-0", focus)}
                style={{ left: `${f.x}%`, top: `${f.y}%`, ...ring }}
              >
                {!reduce && on && <motion.span className="absolute inset-0 rounded-full" style={{ background: "color-mix(in srgb, var(--foreground) 25%, transparent)" }} animate={{ scale: [1, 1.9], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeOut" }} />}
                <motion.span className="relative grid h-7 w-7 place-items-center rounded-full text-[12px] font-semibold " animate={{ scale: on ? 1.08 : 1, backgroundColor: on ? "var(--foreground)" : "var(--surface-1)", color: on ? "var(--surface-1)" : "var(--foreground)" }} transition={{ duration: reduce ? 0 : 0.2 }}>
                  {i + 1}
                </motion.span>
              </button>
            );
          })}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={active} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="absolute right-3 bottom-3 left-3 rounded-xl px-4 py-3   @[480px]:right-auto @[480px]:max-w-[300px]" style={{ background: "rgba(255,255,255,0.86)", color: "var(--foreground)" }} aria-live="polite">
              <p className="m-0 text-[13px] font-semibold">{features[active]?.title}</p>
              <p className="m-0 mt-0.5 text-[12px] leading-snug text-foreground/60">{features[active]?.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Copy + buy */}
        <div>
          <p className="m-0 text-[12px] font-medium tracking-[0.12em] uppercase" style={{ color: p.accent }}>
            {eyebrow}
          </p>
          <h2 id={`${uid}-title`} className="m-0 mt-3 text-[34px] leading-[1.05] font-semibold tracking-[-0.03em] @[640px]:text-[44px]">
            {title}
          </h2>
          <div className="mt-3 flex items-center gap-2 text-[13px]" style={{ color: p.muted }}>
            <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= Math.round(rating) ? p.title : "none"} stroke={p.title} strokeWidth="1.6" aria-hidden="true">
                  <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
              ))}
            </span>
            {rating.toFixed(1)} · {reviewCount.toLocaleString("en-US")} reviews
          </div>
          <p className="m-0 mt-4 max-w-[46ch] text-[15px] leading-relaxed" style={{ color: p.body }}>
            {description}
          </p>

          <ol className="m-0 mt-6 flex list-none flex-col gap-1 p-0">
            {features.map((f, i) => (
              <li key={f.title}>
                <button type="button" onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} aria-pressed={i === active} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 py-2.5 text-left transition-colors", focus)} style={{ background: i === active ? p.card : "transparent", color: p.title, ...ring }}>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors" style={{ background: i === active ? p.title : "transparent", color: i === active ? p.bg : p.muted, border: `1px solid ${i === active ? p.title : p.line}` }}>
                    {i + 1}
                  </span>
                  <span className="text-[14px] font-medium" style={{ color: i === active ? p.title : p.body }}>
                    {f.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <dl className="m-0 mt-6 grid grid-cols-3 border-y py-4" style={{ borderColor: p.line }}>
            {stats.map((s, i) => (
              <div key={s.label} className={cn("px-1", i > 0 && "border-l pl-4")} style={{ borderColor: p.line }}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{s.value}</dd>
                <p className="m-0 text-[12px]" style={{ color: p.muted }} aria-hidden="true">
                  {s.label}
                </p>
              </div>
            ))}
          </dl>

          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 has-[:focus-visible]:ring-2" style={{ borderColor: withAddOn ? p.title : p.line, ...ring }}>
            <input type="checkbox" checked={withAddOn} onChange={(e) => setWithAddOn(e.target.checked)} className="h-4 w-4 cursor-pointer" style={{ accentColor: p.title }} />
            <span className="flex-1 text-[13.5px]">{addOn.label}</span>
            <span className="text-[13.5px] tabular-nums" style={{ color: p.muted }}>
              +{money(addOn.price)}
            </span>
          </label>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={total} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} className="text-[30px] font-semibold tracking-[-0.02em] tabular-nums">
                  {money(total)}
                </motion.span>
              </AnimatePresence>
              {compareAtPrice && (
                <span className="text-[15px] tabular-nums line-through" style={{ color: p.muted }}>
                  {money(compareAtPrice)}
                </span>
              )}
            </div>
            <span className="rounded-full px-2.5 py-1 text-[11.5px] font-medium" style={{ background: `color-mix(in srgb, ${p.amber} 12.2%, transparent)`, color: p.amber }}>
              Free shipping · 30-day returns
            </span>
          </div>
          <button type="button" onClick={add} aria-live="polite" className={cn("relative mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border-0 text-[15px] font-semibold", focus)} style={{ background: state === "added" ? p.accent : p.buttonBg, color: state === "added" ? "var(--foreground)" : p.buttonText, transition: "background-color .25s", ...ring }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={state} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -12 }} transition={{ duration: 0.2 }} className="flex items-center gap-2">
                {state === "loading" ? (
                  <>
                    <motion.span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} aria-hidden="true" />
                    Adding…
                  </>
                ) : state === "added" ? (
                  <>✓ Added to cart</>
                ) : (
                  <>Add to cart · {money(total)}</>
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProductHighlightBlock;
