"use client";

/**
 * Recently Viewed Products, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ViewedProduct {
  id: string;
  name: string;
  price: number;
  was?: number;
  image: string;
  /** Group label, e.g. Today, Yesterday, This week. */
  group: string;
  /** When it was viewed, already formatted (e.g. "12 min ago"). */
  viewed: string;
  badge?: { kind: "drop" | "back" | "low"; label: string };
  zoom?: number;
}
export interface RecentlyViewedProductsProps {
  items?: ViewedProduct[];
  currency?: string;
  title?: string;
  onAdd?: (item: ViewedProduct) => void;
  onRemove?: (item: ViewedProduct) => void;
  onClear?: () => void;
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
    lineHi: "color-mix(in srgb, var(--foreground) 35%, transparent)",
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    amber: "var(--primary)",
    amberText: "var(--surface-1)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    toast: "var(--surface-2)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    amber: "var(--primary)",
    amberText: "var(--foreground)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    toast: "var(--foreground)",
  },
};
type Palette = (typeof PALETTES)["dark"];

const L = "/demo/blocks/product-list";
const ITEMS: ViewedProduct[] = [
  { id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", group: "Today", viewed: "12 min ago", badge: { kind: "drop", label: "Price dropped $50" }, zoom: 1.2 },
  { id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", group: "Today", viewed: "1 h ago", zoom: 1.5 },
  { id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", group: "Today", viewed: "3 h ago", zoom: 1.4 },
  { id: "headphones", name: "Headphones", price: 199, image: "/demo-media/produits/headphones.webp", group: "Yesterday", viewed: "Yesterday, 21:40", badge: { kind: "back", label: "Back in stock" } },
  { id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", group: "Yesterday", viewed: "Yesterday, 18:05", zoom: 1.5 },
  { id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", group: "This week", viewed: "Mon", badge: { kind: "low", label: "Only 3 left" } },
  { id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", group: "This week", viewed: "Mon", zoom: 1.4 },
  { id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", group: "This week", viewed: "Sun" },
];

const money = (n: number, c: string) => `${c}${n.toFixed(2)}`;

function Badge({ kind, label, p }: { kind: "drop" | "back" | "low"; label: string; p: Palette }) {
  const style = kind === "drop" ? { background: p.accent, color: p.accentText } : kind === "low" ? { background: p.amber, color: p.amberText } : { background: "var(--foreground)", color: "var(--surface-1)" };
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap" style={style}>
      {kind === "drop" ? (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      ) : null}
      {label}
    </span>
  );
}

export function RecentlyViewedProducts({ items = ITEMS, currency = "$", title = "Recently viewed", onAdd, onRemove, onClear, theme: themeProp, className }: RecentlyViewedProductsProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [list, setList] = React.useState(items);
  const [added, setAdded] = React.useState<string[]>([]);
  const [toast, setToast] = React.useState<{ id: number; text: string; restore: ViewedProduct[] } | null>(null);
  const [edge, setEdge] = React.useState({ start: true, end: false });
  const scroller = React.useRef<HTMLDivElement>(null);
  const toastTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastSeq = React.useRef(0);
  const anim = React.useRef<{ stop: () => void } | null>(null);

  const groups = list.reduce<{ label: string; items: ViewedProduct[] }[]>((acc, it) => {
    const g = acc.find((x) => x.label === it.group);
    if (g) g.items.push(it);
    else acc.push({ label: it.group, items: [it] });
    return acc;
  }, []);

  const syncEdges = React.useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  }, []);
  React.useEffect(() => {
    syncEdges();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncEdges, list.length]);
  React.useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      anim.current?.stop();
    },
    [],
  );

  const showToast = (text: string, restore: ViewedProduct[]) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, text, restore });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };
  const remove = (it: ViewedProduct) => {
    setList((cur) => cur.filter((x) => x.id !== it.id));
    onRemove?.(it);
    showToast(`Removed ${it.name}`, list);
  };
  const clear = () => {
    setList([]);
    onClear?.();
    showToast("History cleared", list);
  };
  const undo = () => {
    if (!toast) return;
    setList(toast.restore);
    setToast(null);
  };
  const quickAdd = (it: ViewedProduct) => {
    setAdded((cur) => (cur.includes(it.id) ? cur : [...cur, it.id]));
    onAdd?.(it);
  };
  const page = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const to = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dir * el.clientWidth * 0.8));
    anim.current?.stop();
    if (reduce) {
      el.scrollLeft = to;
      return;
    }
    // Snap fights a programmatic tween, so switch it off while the arrows scroll.
    el.style.scrollSnapType = "none";
    anim.current = animate(el.scrollLeft, to, { duration: 0.55, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.scrollLeft = v), onComplete: () => (el.style.scrollSnapType = "") });
  };

  const arrow = (dir: 1 | -1, disabled: boolean) => (
    <button
      type="button"
      onClick={() => page(dir)}
      disabled={disabled}
      aria-label={dir === 1 ? "Scroll right" : "Scroll left"}
      className="grid size-9 place-items-center rounded-full border transition-opacity disabled:opacity-30"
      style={{ borderColor: p.line, color: p.title }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir === 1 ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
      </svg>
    </button>
  );

  return (
    <section className={cn("relative w-full overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-20", className)} style={{ background: p.bg, color: p.body }}>
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 sm:px-8">
          <div>
            <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]" style={{ color: p.title }}>
              {title}
            </h2>
            <p className="mt-1 text-[14px]" aria-live="polite">
              {list.length ? `${list.length} product${list.length === 1 ? "" : "s"} from the last 7 days` : "Your browsing history is empty"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {list.length ? (
              <button type="button" onClick={clear} className="mr-1 rounded-full px-3 py-2 text-[13px] font-medium underline-offset-4 hover:underline" style={{ color: p.body }}>
                Clear history
              </button>
            ) : null}
            <div className="hidden gap-2 sm:flex">
              {arrow(-1, edge.start || !list.length)}
              {arrow(1, edge.end || !list.length)}
            </div>
          </div>
        </div>

        <div className="relative mt-6">
          <AnimatePresence mode="wait" initial={false}>
            {list.length ? (
              <motion.div key="list" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div ref={scroller} onScroll={syncEdges} className="flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden" role="list" aria-label={title}>
                  <AnimatePresence initial={false}>
                    {groups.map((g) => (
                      <motion.div key={g.label} layout={!reduce} exit={{ opacity: 0 }} className="flex shrink-0 gap-3" role="presentation">
                        <div className="flex w-5 shrink-0 snap-start items-start justify-center pt-2 sm:w-6" aria-hidden="true">
                          <span className="text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap uppercase [writing-mode:vertical-rl] rotate-180" style={{ color: p.muted }}>
                            {g.label}
                          </span>
                        </div>
                        <AnimatePresence initial={false} mode="popLayout">
                          {g.items.map((it) => {
                            const isAdded = added.includes(it.id);
                            return (
                              <motion.article
                                key={it.id}
                                role="listitem"
                                aria-label={`${it.name}, ${money(it.price, currency)}, viewed ${it.viewed}`}
                                layout={!reduce}
                                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                                className="group relative w-[150px] shrink-0 snap-start sm:w-[190px]"
                              >
                                <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: p.tile }}>
                                  <a href="#" className="block h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" aria-label={`View ${it.name}`}>
                                    {/* eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic */}
                                    <img src={it.image} alt="" width={400} height={400} className="h-full w-full object-cover" style={{ transform: `scale(${it.zoom ?? 1})` }} />
                                  </a>
                                  {it.badge ? (
                                    <span className="pointer-events-none absolute top-2 left-2">
                                      <Badge kind={it.badge.kind} label={it.badge.label} p={p} />
                                    </span>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={() => remove(it)}
                                    aria-label={`Remove ${it.name} from history`}
                                    className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-foreground/60 text-background opacity-100  transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                                  >
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                                      <path d="M6 6l12 12M18 6 6 18" />
                                    </svg>
                                  </button>
                                  <motion.button
                                    type="button"
                                    onClick={() => quickAdd(it)}
                                    aria-label={isAdded ? `${it.name} added to cart` : `Add ${it.name} to cart`}
                                    whileTap={reduce ? undefined : { scale: 0.9 }}
                                    animate={{ background: isAdded ? p.accent : "var(--surface-1)", color: isAdded ? p.accentText : "var(--foreground)", width: isAdded ? 76 : 32 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                                    className="absolute right-2 bottom-2 flex h-8 items-center justify-center gap-1 overflow-hidden rounded-full text-[12px] font-semibold whitespace-nowrap "
                                  >
                                    {isAdded ? (
                                      <>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                          <path d="M5 12.5 10 17l9-10" />
                                        </svg>
                                        Added
                                      </>
                                    ) : (
                                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                                        <path d="M12 5v14M5 12h14" />
                                      </svg>
                                    )}
                                  </motion.button>
                                </div>
                                <div className="px-0.5 pt-2.5">
                                  <p className="truncate text-[14px] font-medium" style={{ color: p.title }}>
                                    {it.name}
                                  </p>
                                  <p className="mt-0.5 flex items-baseline gap-2 text-[13px] tabular-nums">
                                    <span className="font-semibold" style={{ color: p.title }}>
                                      {money(it.price, currency)}
                                    </span>
                                    {it.was ? (
                                      <span className="text-[12px] line-through" style={{ color: p.muted }}>
                                        {money(it.was, currency)}
                                      </span>
                                    ) : null}
                                  </p>
                                  <p className="mt-1 flex items-center gap-1 text-[11px]" style={{ color: p.muted }}>
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                      <circle cx="12" cy="12" r="8.5" />
                                      <path d="M12 7.5V12l3 2" />
                                    </svg>
                                    {it.viewed}
                                  </p>
                                </div>
                              </motion.article>
                            );
                          })}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-4 flex flex-col items-center rounded-xl border border-dashed px-6 py-12 text-center sm:mx-8"
                style={{ borderColor: p.line }}
              >
                <span className="grid size-12 place-items-center rounded-full" style={{ background: p.ghost, color: p.title }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </span>
                <p className="mt-4 text-[16px] font-medium" style={{ color: p.title }}>
                  Nothing here yet
                </p>
                <p className="mt-1 max-w-[320px] text-[14px]">Products you look at show up here, so you can find them again without searching.</p>
                <a href="#" className="mt-5 rounded-full px-5 py-2.5 text-[14px] font-semibold" style={{ background: p.buttonBg, color: p.buttonText }}>
                  Start browsing
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Undo toast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex items-center gap-4 rounded-full py-2 pr-2 pl-4 text-[13px] text-background "
              style={{ background: p.toast }}
            >
              <span>{toast.text}</span>
              <button type="button" onClick={undo} className="rounded-full bg-surface-1 px-3 py-1 text-[12px] font-semibold text-foreground">
                Undo
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default RecentlyViewedProducts;
