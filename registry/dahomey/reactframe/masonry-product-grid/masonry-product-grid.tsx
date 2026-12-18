"use client";

/**
 * Masonry Product Grid, from ReactFrame (https://reactframe.com).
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

type Ratio = "1/1" | "3/4" | "4/5" | "2/3" | "4/3" | "3/2";
export type MasonryTile =
  | { kind: "product"; id: string; name: string; price: number; was?: number; image: string; ratio: Ratio; category: string; focus?: string; tag?: string }
  | { kind: "story"; id: string; ratio: Ratio; kicker: string; title: string; cta: string; category?: string }
  | { kind: "quote"; id: string; ratio: Ratio; quote: string; author: string; product: string; category?: string }
  | { kind: "note"; id: string; ratio: Ratio; title: string; detail: string; category?: string };

export interface MasonryProductGridProps {
  title?: string;
  tiles?: MasonryTile[];
  categories?: string[];
  currency?: string;
  onAdd?: (id: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-2)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", tile: "var(--foreground)", accent: "var(--brand-3)", accentText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--surface-2)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", tile: "var(--surface-2)", accent: "var(--brand-3)", accentText: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};

const L = "/demo/blocks/product-list";
const TILES: MasonryTile[] = [
  { kind: "product", id: "bottle", name: "Clay Jar", price: 39, image: "/demo-media/produits/jar.webp", ratio: "2/3", category: "Outdoor", tag: "Best seller" },
  { kind: "product", id: "stand", name: "Laptop", price: 49, was: 89, image: "/demo-media/produits/laptop.webp", ratio: "4/3", category: "Desk" },
  { kind: "story", id: "desk-edit", ratio: "4/5", kicker: "Collection", title: "The desk edit", cta: "Shop 21 pieces", category: "Desk" },
  { kind: "product", id: "earbuds", name: "Wireless Headphones", price: 129, image: "/demo-media/produits/headphones.webp", ratio: "1/1", category: "Audio" },
  { kind: "product", id: "watch", name: "Minimal Watch", price: 79, was: 129, image: "/demo-media/produits/watch.webp", ratio: "3/4", category: "Watches" },
  { kind: "quote", id: "q1", ratio: "1/1", quote: "Survived two winters of trail runs and still looks new.", author: "Ines, Lisbon", product: "Carved Stool", category: "Outdoor" },
  { kind: "product", id: "shoes", name: "Carved Stool", price: 99, was: 149, image: "/demo-media/produits/stool.webp", ratio: "4/5", category: "Outdoor", focus: "40% 50%" },
  { kind: "product", id: "notebook", name: "Instant Camera", price: 24, image: "/demo-media/produits/camera.webp", ratio: "3/4", category: "Desk" },
  { kind: "product", id: "headphones", name: "Studio Headphones", price: 199, image: "/demo-media/produits/headphones.webp", ratio: "1/1", category: "Audio", tag: "New" },
  { kind: "note", id: "ship", ratio: "3/2", title: "Free shipping over $75", detail: "Free returns for 30 days, too.", category: undefined },
  { kind: "product", id: "lamp", name: "Potted Plant", price: 59, image: "/demo-media/produits/plant.webp", ratio: "2/3", category: "Desk" },
  { kind: "product", id: "watch-steel", name: "Minimal Watch 38mm", price: 89, image: "/demo-media/produits/watch.webp", ratio: "1/1", category: "Watches" },
  { kind: "product", id: "backpack", name: "Calabash Bowl", price: 89, image: "/demo-media/produits/calabash.webp", ratio: "4/5", category: "Outdoor" },
  { kind: "quote", id: "q2", ratio: "4/3", quote: "The stand fixed my neck. Not exaggerating.", author: "Dev, Leeds", product: "Laptop", category: "Desk" },
];
const CATEGORIES = ["All", "Audio", "Desk", "Outdoor", "Watches"];

const ratioNum = (r: Ratio) => {
  const [w, h] = r.split("/").map(Number);
  return h / w;
};
// Greedy masonry: each tile goes to the currently shortest column. Pure, so the server and
// the browser agree; the column count is picked by container queries, not by measuring.
function columns<T extends { ratio: Ratio }>(items: T[], n: number) {
  const cols: T[][] = Array.from({ length: n }, () => []);
  const heights = new Array(n).fill(0);
  for (const it of items) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i].push(it);
    heights[i] += ratioNum(it.ratio) + 0.06;
  }
  return cols;
}
const money = (n: number, c: string) => `${c}${n % 1 ? n.toFixed(2) : n}`;

export function MasonryProductGrid({ title = "Fresh finds", tiles = TILES, categories = CATEGORIES, currency = "$", onAdd, theme: themeProp, className }: MasonryProductGridProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [filter, setFilter] = React.useState("All");
  const [compact, setCompact] = React.useState(false);
  const [saved, setSaved] = React.useState<string[]>(["earbuds"]);
  const [added, setAdded] = React.useState<string[]>([]);
  const sectionRef = React.useRef<HTMLElement>(null);
  // null until mounted: the first paint uses container queries, then one measured layout takes over.
  const [width, setWidth] = React.useState<number | null>(null);
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    // The section is the @container, so measure it (not the padded grid) to match the CSS breakpoints.
    const ro = new ResizeObserver(([e]) => setWidth(e.borderBoxSize?.[0]?.inlineSize ?? e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shown = tiles.filter((t) => filter === "All" || t.category === filter || (t.kind === "note" && !t.category));
  const productCount = shown.filter((t) => t.kind === "product").length;
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  // Which layout shows at which container width. Compact adds one column everywhere.
  const layouts: { n: number; cls: string }[] = compact
    ? [
        { n: 3, cls: "grid @[640px]:hidden" },
        { n: 4, cls: "hidden @[640px]:grid @[960px]:hidden" },
        { n: 5, cls: "hidden @[960px]:grid" },
      ]
    : [
        { n: 2, cls: "grid @[640px]:hidden" },
        { n: 3, cls: "hidden @[640px]:grid @[960px]:hidden" },
        { n: 4, cls: "hidden @[960px]:grid" },
      ];

  const tile = (t: MasonryTile, layout: number, animated: boolean, small = false) => {
    const key = `${layout}-${t.id}`;
    const motionOn = animated && !reduce;
    const common = motionOn
      ? { layout: "position" as const, layoutId: `${uid}-${layout}-${t.id}`, initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.94 }, transition: { type: "spring" as const, stiffness: 240, damping: 30 } }
      : { initial: false as const };
    const box = { aspectRatio: t.ratio.replace("/", " / ") };

    if (t.kind === "story")
      return (
        <motion.li key={key} {...common} className="relative overflow-hidden rounded-xl" style={{ ...box, background: p.accent, color: p.accentText }}>
          <a href="#" onClick={(e) => e.preventDefault()} className={cn("group/story flex h-full flex-col justify-between no-underline outline-none focus-visible:ring-2 focus-visible:ring-inset", small ? "p-3" : "p-4 @[640px]:p-5")} style={{ color: p.accentText, ["--tw-ring-color" as string]: p.accentText }}>
            <span className={cn("text-[11px] font-semibold tracking-[0.14em] uppercase opacity-70", small && "text-[9.5px] tracking-[0.1em]")}>{t.kicker}</span>
            <span>
              <span className={cn("block leading-[1.02] font-semibold tracking-[-0.03em]", small ? "text-[17px]" : "text-[26px] @[640px]:text-[32px]")}>{t.title}</span>
              <span className={cn("mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold", small && "mt-2 text-[11.5px]")}>
                {small ? "Shop" : t.cta}
                <span className="transition-transform duration-300 group-hover/story:translate-x-1" aria-hidden="true">
                  →
                </span>
              </span>
            </span>
          </a>
        </motion.li>
      );
    if (t.kind === "quote")
      return (
        <motion.li key={key} {...common} className={cn("relative flex flex-col justify-between overflow-hidden rounded-xl border", small ? "p-3" : "p-4 @[640px]:p-5")} style={{ ...box, background: p.card, borderColor: p.line }}>
          <span className={cn("font-serif leading-none", small ? "hidden" : "text-[40px]")} style={{ color: p.accent }} aria-hidden="true">
            “
          </span>
          <figure className="m-0">
            <blockquote className={cn("m-0 leading-snug font-medium", small ? "line-clamp-3 text-[11.5px]" : "text-[15px] @[640px]:text-[16.5px]")}>{t.quote}</blockquote>
            <figcaption className={cn("mt-3 text-[12px]", small && "sr-only")} style={{ color: p.muted }}>
              {t.author} · on {t.product}
            </figcaption>
          </figure>
        </motion.li>
      );
    if (t.kind === "note")
      return (
        <motion.li key={key} {...common} className={cn("relative flex flex-col justify-end overflow-hidden rounded-xl border border-dashed", small ? "p-3" : "p-4 @[640px]:p-5")} style={{ ...box, borderColor: p.line }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: p.accent }}>
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
          </svg>
          <span className={cn("mt-2 font-semibold", small ? "text-[12px] leading-tight" : "text-[15px]")}>{t.title}</span>
          <span className={cn("mt-0.5 text-[12.5px]", small && "sr-only")} style={{ color: p.body }}>
            {t.detail}
          </span>
        </motion.li>
      );

    const isSaved = saved.includes(t.id);
    const isAdded = added.includes(t.id);
    return (
      <motion.li key={key} {...common} className="group relative overflow-hidden rounded-xl" style={{ ...box, background: p.tile }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.image} alt={t.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]" style={{ objectPosition: t.focus ?? "50% 50%" }} />
        {t.tag && (
          <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold tracking-[0.04em] uppercase" style={{ background: "var(--foreground)", color: "var(--surface-1)" }}>
            {t.tag}
          </span>
        )}
        <motion.button
          type="button"
          aria-label={isSaved ? `Remove ${t.name} from wishlist` : `Save ${t.name} to wishlist`}
          aria-pressed={isSaved}
          onClick={() => setSaved((s) => (isSaved ? s.filter((x) => x !== t.id) : [...s, t.id]))}
          whileTap={reduce ? undefined : { scale: 0.85 }}
          className={cn("absolute z-10 grid cursor-pointer place-items-center rounded-full border-0 outline-none focus-visible:ring-2", small ? "top-1.5 right-1.5 h-7 w-7" : "top-2.5 right-2.5 h-8 w-8")}
          style={{ background: "rgba(255,255,255,0.88)", color: isSaved ? "var(--destructive)" : "var(--foreground)", ["--tw-ring-color" as string]: "var(--foreground)" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />
          </svg>
        </motion.button>
        {/* Price pill at rest, full bar on hover / focus */}
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums transition-opacity duration-200 group-focus-within:opacity-0 group-hover:opacity-0" style={{ background: "rgba(255,255,255,0.92)", color: "var(--foreground)" }}>
          {money(t.price, currency)}
          {t.was && <s className="ml-1 font-normal opacity-50">{money(t.was, currency)}</s>}
        </span>
        <div className="absolute inset-x-2 bottom-2 flex translate-y-3 items-center gap-2 rounded-xl p-2 pl-3 opacity-0  transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100" style={{ background: "color-mix(in srgb, var(--foreground) 82%, transparent)", color: "var(--surface-1)" }}>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium">{t.name}</span>
            <span className="block text-[12px] tabular-nums opacity-70">
              {money(t.price, currency)}
              {t.was && <s className="ml-1">{money(t.was, currency)}</s>}
            </span>
          </span>
          <button
            type="button"
            aria-label={isAdded ? `${t.name} added to cart` : `Add ${t.name} to cart`}
            onClick={() => {
              if (isAdded) return;
              setAdded((a) => [...a, t.id]);
              onAdd?.(t.id);
            }}
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 outline-none focus-visible:ring-2"
            style={{ background: isAdded ? p.accent : "var(--surface-1)", color: isAdded ? p.accentText : "var(--foreground)", ["--tw-ring-color" as string]: "var(--surface-1)" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={isAdded ? "m5 12 5 5 9-10" : "M12 5v14M5 12h14"} />
            </svg>
          </button>
        </div>
      </motion.li>
    );
  };

  return (
    <section ref={sectionRef} className={cn("@container w-full py-12", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[28px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[34px]">{title}</h2>
            <p className="m-0 mt-1.5 text-[14px] tabular-nums" style={{ color: p.body }} aria-live="polite">
              {productCount} products{filter !== "All" ? ` in ${filter}` : ""}
            </p>
          </div>
          <div role="radiogroup" aria-label="Grid density" className="flex rounded-full border p-0.5" style={{ borderColor: p.line }}>
            {[
              { v: false, label: "Cozy", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
              { v: true, label: "Compact", icon: "M3 3h5v5H3zM9.5 3h5v5h-5zM16 3h5v5h-5zM3 9.5h5v5H3zM9.5 9.5h5v5h-5zM16 9.5h5v5h-5zM3 16h5v5H3zM9.5 16h5v5h-5zM16 16h5v5h-5z" },
            ].map((o) => {
              const on = compact === o.v;
              return (
                <button key={o.label} type="button" role="radio" aria-checked={on} aria-label={o.label} onClick={() => setCompact(o.v)} className="relative grid h-8 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent outline-none focus-visible:ring-2" style={{ color: on ? p.bg : p.body, ...ring }}>
                  {on && <motion.span layoutId={`${uid}-density`} className="absolute inset-0 rounded-full" style={{ background: p.title }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="relative">
                    <path d={o.icon} />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label="Filter by category">
          {categories.map((c) => {
            const on = c === filter;
            return (
              <button key={c} type="button" role="radio" aria-checked={on} onClick={() => setFilter(c)} className={cn("relative h-9 shrink-0 cursor-pointer rounded-full border-0 px-4 text-[13px] font-medium", focus)} style={{ background: on ? "transparent" : p.chip, color: on ? p.bg : p.body, ...ring }}>
                {on && <motion.span layoutId={`${uid}-filter`} className="absolute inset-0 rounded-full" style={{ background: p.title }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 36 }} />}
                <span className="relative">{c}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          {width === null ? (
            // Server render and first paint: every column count, one shown per container width.
            layouts.map(({ n, cls }) => (
              <div key={n} className={cn("items-start gap-3 @[640px]:gap-4", cls)} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
                {columns(shown, n).map((col, ci) => (
                  <ul key={ci} className="m-0 flex list-none flex-col gap-3 p-0 @[640px]:gap-4">
                    {col.map((t) => tile(t, n, false))}
                  </ul>
                ))}
              </div>
            ))
          ) : (
            <LayoutGroup id={uid}>
              {(() => {
                const n = (width >= 960 ? 4 : width >= 640 ? 3 : 2) + (compact ? 1 : 0);
                // Narrow columns get the compact text tiles.
                const small = (width - (width >= 640 ? 64 : 32)) / n < 170;
                return (
                  <div className="grid items-start gap-3 @[640px]:gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
                    {columns(shown, n).map((col, ci) => (
                      <ul key={ci} className="m-0 flex list-none flex-col gap-3 p-0 @[640px]:gap-4">
                        <AnimatePresence mode="popLayout" initial={false}>
                          {col.map((t) => tile(t, 0, true, small))}
                        </AnimatePresence>
                      </ul>
                    ))}
                  </div>
                );
              })()}
            </LayoutGroup>
          )}
        </div>
      </div>
    </section>
  );
}
