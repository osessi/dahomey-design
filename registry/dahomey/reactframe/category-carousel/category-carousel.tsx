"use client";

/**
 * Category Carousel, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface CarouselCategory {
  id: string;
  name: string;
  count: number;
  /** Leave out for a text bubble (used for Sale). */
  image?: string;
  /** How much to enlarge the photo inside the circle. */
  zoom?: number;
  isNew?: boolean;
  label?: string;
}
export interface CarouselProduct {
  id: string;
  name: string;
  price: number;
  was?: number;
  image: string;
  categories: string[];
}

export interface CategoryCarouselProps {
  title?: string;
  subtitle?: string;
  categories?: CarouselCategory[];
  products?: CarouselProduct[];
  defaultCategory?: string;
  currency?: string;
  onSelect?: (category: CarouselCategory) => void;
  onAdd?: (product: CarouselProduct) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-2)", tile: "var(--foreground)", accent: "var(--brand-3)", accentText: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", tile: "var(--surface-2)", accent: "var(--brand-3)", accentText: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};

const L = "/demo/blocks/product-list";
const CATEGORIES: CarouselCategory[] = [
  { id: "sale", name: "Sale", count: 3, label: "−40%" },
  { id: "audio", name: "Audio", count: 2, image: "/demo-media/produits/headphones.webp", zoom: 2 },
  { id: "watches", name: "Watches", count: 1, image: "/demo-media/produits/watch.webp", zoom: 1.05, isNew: true },
  { id: "desk", name: "Desk setup", count: 3, image: "/demo-media/produits/laptop.webp", zoom: 1.45 },
  { id: "lighting", name: "Lighting", count: 1, image: "/demo-media/produits/plant.webp", zoom: 1.75 },
  { id: "bags", name: "Bags", count: 1, image: "/demo-media/produits/calabash.webp", zoom: 2 },
  { id: "running", name: "Running", count: 1, image: "/demo-media/produits/stool.webp", zoom: 1.5 },
  { id: "hydration", name: "Hydration", count: 1, image: "/demo-media/produits/jar.webp", zoom: 1.8, isNew: true },
  { id: "stationery", name: "Stationery", count: 1, image: "/demo-media/produits/camera.webp", zoom: 2 },
  { id: "earbuds", name: "Earbuds", count: 1, image: "/demo-media/produits/speaker.webp", zoom: 1.8 },
];
const PRODUCTS: CarouselProduct[] = [
  { id: "headphones", name: "Studio Headphones", price: 199, image: "/demo-media/produits/headphones.webp", categories: ["audio"] },
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", categories: ["audio", "earbuds"] },
  { id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", categories: ["watches", "sale"] },
  { id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", categories: ["desk", "sale"] },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", categories: ["desk", "stationery"] },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", categories: ["desk", "lighting"] },
  { id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", categories: ["bags"] },
  { id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", categories: ["running", "sale"] },
  { id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", categories: ["hydration"] },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;

export function CategoryCarousel({
  title = "Shop by category",
  subtitle = "Ten corners of the store, one tap away.",
  categories = CATEGORIES,
  products = PRODUCTS,
  defaultCategory = "audio",
  currency = "$",
  onSelect,
  onAdd,
  theme: themeProp,
  className,
}: CategoryCarouselProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = React.useState(defaultCategory);
  const [added, setAdded] = React.useState<string[]>([]);
  const [edges, setEdges] = React.useState({ start: true, end: false });
  const drag = React.useRef<{ x: number; left: number; moved: boolean; id: number } | null>(null);
  const suppressClick = React.useRef(false);

  // Scroll progress: thumb size is the visible share, position follows scrollLeft.
  const ratio = useMotionValue(1);
  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 300, damping: 40 });
  const thumbLeft = useTransform([smooth, ratio] as const, ([v, r]: number[]) => `${v * (1 - r) * 100}%`);
  const thumbWidth = useTransform(ratio, (r) => `${Math.max(12, r * 100)}%`);

  const measure = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    ratio.set(el.scrollWidth ? el.clientWidth / el.scrollWidth : 1);
    progress.set(max > 0 ? el.scrollLeft / max : 0);
    setEdges((e) => {
      const next = { start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 };
      return e.start === next.start && e.end === next.end ? e : next;
    });
  }, [ratio, progress]);
  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };
  const select = (i: number, focus = false) => {
    const c = categories[i];
    if (!c) return;
    setActive(c.id);
    onSelect?.(c);
    const tab = tabRefs.current[i];
    if (focus) tab?.focus({ preventScroll: true });
    tab?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "nearest" });
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = categories.length - 1;
    const to = e.key === "ArrowRight" ? Math.min(last, i + 1) : e.key === "ArrowLeft" ? Math.max(0, i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (to === null) return;
    e.preventDefault();
    select(to, true);
  };

  // Mouse drag to scroll; touch and trackpads scroll natively.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = trackRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      el.setPointerCapture(d.id);
      // Snapping fights a manual drag; turn it off until the mouse is released.
      el.style.scrollSnapType = "none";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    if (drag.current?.moved) {
      suppressClick.current = true;
      if (trackRef.current) trackRef.current.style.scrollSnapType = "";
    }
    drag.current = null;
  };

  const activeIndex = Math.max(0, categories.findIndex((c) => c.id === active));
  const current = categories[activeIndex];
  const items = products.filter((x) => x.categories.includes(current?.id ?? ""));
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const fade = `linear-gradient(90deg, ${edges.start ? "var(--foreground)" : "transparent"} 0, var(--foreground) 48px, var(--foreground) calc(100% - 48px), ${edges.end ? "var(--foreground)" : "transparent"} 100%)`;

  const arrow = (dir: 1 | -1) => (
    <button type="button" onClick={() => scrollByPage(dir)} disabled={dir === -1 ? edges.start : edges.end} aria-label={dir === -1 ? "Scroll categories left" : "Scroll categories right"} className={cn("grid h-10 w-10 cursor-pointer place-items-center rounded-full border bg-transparent transition-opacity disabled:cursor-default disabled:opacity-30", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: dir === 1 ? "rotate(180deg)" : undefined }}>
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>
  );

  return (
    <section className={cn("@container w-full py-12", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 @[640px]:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[28px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[34px]">{title}</h2>
            <p className="m-0 mt-1.5 text-[14.5px]" style={{ color: p.body }}>
              {subtitle}
            </p>
          </div>
          <div className="hidden shrink-0 gap-2 @[560px]:flex">
            {arrow(-1)}
            {arrow(1)}
          </div>
        </div>

        {/* Track */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Categories"
          onScroll={measure}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.stopPropagation();
              e.preventDefault();
              suppressClick.current = false;
            }
          }}
          className="-mx-4 mt-7 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-2 pb-3 [scrollbar-width:none] select-none @[640px]:-mx-2 @[640px]:scroll-px-2 @[640px]:gap-6 @[640px]:px-2 [&::-webkit-scrollbar]:hidden"
          style={{ WebkitMaskImage: fade, maskImage: fade }}
        >
          {categories.map((c, i) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${c.id}`}
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => onKey(e, i)}
                className="group flex w-[88px] shrink-0 cursor-pointer snap-start flex-col items-center gap-2.5 border-0 bg-transparent p-0 outline-none @[640px]:w-[112px]"
                style={{ color: p.title }}
              >
                <span className="relative grid h-[88px] w-[88px] place-items-center @[640px]:h-[112px] @[640px]:w-[112px]">
                  {on && <motion.span layoutId={`${uid}-ring`} className="absolute -inset-[5px] rounded-full border-2" style={{ borderColor: p.accent }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="absolute -inset-[5px] rounded-full border-2 border-transparent group-focus-visible:border-[var(--fr)]" style={{ ["--fr" as string]: p.ring }} aria-hidden="true" />
                  <span className="relative h-full w-full overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-[1.04] group-active:scale-[0.97]" style={{ background: c.image ? p.tile : p.accent }}>
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.08]" style={{ transform: `scale(${c.zoom ?? 1})`, transformOrigin: "50% 50%" }} />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-[22px] font-bold tracking-[-0.03em] @[640px]:text-[26px]" style={{ color: p.accentText }}>
                        {c.label}
                      </span>
                    )}
                  </span>
                  {c.isNew && (
                    <span className="absolute -top-1 -right-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold tracking-[0.04em] uppercase" style={{ background: p.buttonBg, color: p.buttonText }}>
                      New
                    </span>
                  )}
                </span>
                <span className="flex flex-col items-center">
                  <span className="text-[13.5px] font-medium whitespace-nowrap" style={{ color: on ? p.title : p.body }}>
                    {c.name}
                  </span>
                  <span className="text-[11.5px]" style={{ color: p.muted }}>
                    {c.count} {c.count === 1 ? "item" : "items"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll progress */}
        <div aria-hidden="true" className="relative mt-3 h-[3px] overflow-hidden rounded-full" style={{ background: p.line }}>
          <motion.span className="absolute inset-y-0 rounded-full" style={{ left: thumbLeft, width: thumbWidth, background: p.title }} />
        </div>

        {/* Products in the selected category */}
        <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${current?.id}`} className="mt-9">
          <div className="flex items-baseline justify-between gap-3">
            <p className="m-0 text-[15px] font-semibold" aria-live="polite">
              {current?.name} <span style={{ color: p.muted }}>· {items.length} {items.length === 1 ? "product" : "products"}</span>
            </p>
            <a href="#" onClick={(e) => e.preventDefault()} className={cn("rounded text-[13px] font-medium underline-offset-4 hover:underline", focus)} style={{ color: p.body, ...ring }}>
              Shop all {current?.name} →
            </a>
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.ul key={current?.id} className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 @[760px]:grid-cols-4 @[760px]:gap-4" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              {items.map((x, i) => {
                const isAdded = added.includes(x.id);
                return (
                  <motion.li key={x.id} className="overflow-hidden rounded-xl" style={{ background: p.card }} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.05 * i, duration: 0.3 }}>
                    <div className="relative aspect-[4/3] overflow-hidden" style={{ background: p.tile }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={x.image} alt={x.name} className="absolute inset-0 h-full w-full object-cover" />
                      {x.was && (
                        <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: p.accent, color: p.accentText }}>
                          −{Math.round((1 - x.price / x.was) * 100)}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-2 p-3.5">
                      <div className="min-w-0">
                        <p className="m-0 truncate text-[14px] font-medium">{x.name}</p>
                        <p className="m-0 mt-0.5 text-[13.5px] tabular-nums">
                          {money(x.price, currency)}
                          {x.was && (
                            <s className="ml-1.5 text-[12.5px]" style={{ color: p.muted }}>
                              {money(x.was, currency)}
                            </s>
                          )}
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        aria-label={isAdded ? `${x.name} added to cart` : `Add ${x.name} to cart`}
                        aria-pressed={isAdded}
                        onClick={() => {
                          if (isAdded) return;
                          setAdded((a) => [...a, x.id]);
                          onAdd?.(x);
                        }}
                        whileTap={reduce ? undefined : { scale: 0.9 }}
                        className={cn("grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0", focus)}
                        style={{ background: isAdded ? p.accent : p.buttonBg, color: isAdded ? p.accentText : p.buttonText, ...ring, ["--tw-ring-offset-color" as string]: p.card }}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.svg key={isAdded ? "ok" : "plus"} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" initial={reduce ? false : { scale: 0.4, rotate: -60, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={reduce ? undefined : { scale: 0.4, opacity: 0 }} transition={{ duration: 0.18 }}>
                            <path d={isAdded ? "m5 12 5 5 9-10" : "M12 5v14M5 12h14"} />
                          </motion.svg>
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
