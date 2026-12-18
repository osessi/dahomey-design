"use client";

/**
 * Category Grid Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface GridCategory {
  id: string;
  name: string;
  count: number;
  from: number;
  image?: string;
  subcategories?: string[];
  badge?: string;
  /** Bento size on wide screens. */
  size?: "large" | "wide" | "small";
  href?: string;
}

export interface CategoryGridBlockProps {
  title?: string;
  subtitle?: string;
  categories?: GridCategory[];
  currency?: string;
  viewAllHref?: string;
  onSelect?: (category: GridCategory) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", tile: "var(--foreground)", tileText: "var(--surface-1)", tileMuted: "color-mix(in srgb, var(--foreground) 55%, transparent)", chip: "color-mix(in srgb, var(--foreground) 8%, transparent)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", tile: "var(--surface-2)", tileText: "var(--foreground)", tileMuted: "color-mix(in srgb, var(--foreground) 55%, transparent)", chip: "color-mix(in srgb, var(--foreground) 7%, transparent)", accent: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const CATEGORIES: GridCategory[] = [
  { id: "audio", name: "Audio", count: 24, from: 49, image: "/demo-media/produits/headphones.webp", subcategories: ["Earbuds", "Headphones", "Speakers"], badge: "New season", size: "large" },
  { id: "watches", name: "Watches", count: 12, from: 79, image: "/demo-media/produits/watch.webp", subcategories: ["Leather", "Steel", "Straps"], size: "small" },
  { id: "running", name: "Running", count: 18, from: 59, image: "/demo-media/produits/stool.webp", subcategories: ["Shoes", "Socks", "Belts"], size: "small" },
  { id: "drinkware", name: "Drinkware", count: 9, from: 24, image: "/demo-media/produits/jar.webp", subcategories: ["Bottles", "Tumblers"], size: "small" },
  { id: "stationery", name: "Stationery", count: 31, from: 8, image: "/demo-media/produits/camera.webp", subcategories: ["Notebooks", "Pens", "Planners"], size: "small" },
  { id: "desk", name: "Desk setup", count: 15, from: 29, image: "/demo-media/produits/laptop.webp", subcategories: ["Stands", "Lamps", "Organizers"], badge: "Up to 40% off", size: "wide" },
  { id: "bags", name: "Bags", count: 11, from: 39, image: "/demo-media/produits/calabash.webp", subcategories: ["Backpacks", "Totes", "Pouches"], size: "wide" },
];
const SPAN = { large: "col-span-2 row-span-2 @[860px]:col-span-2 @[860px]:row-span-2", wide: "col-span-2", small: "col-span-1" };

export function CategoryGridBlock({ title = "Shop by category", subtitle = "Everyday essentials, designed to last and made to be used.", categories = CATEGORIES, currency = "$", viewAllHref = "#", onSelect, theme: themeProp, className }: CategoryGridBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const [hover, setHover] = React.useState<string | null>(null);
  const [broken, setBroken] = React.useState<Record<string, boolean>>({});
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const total = categories.reduce((a, c) => a + c.count, 0);

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      <div className="mx-auto max-w-6xl px-4 py-12 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[30px] leading-tight font-semibold tracking-[-0.03em] @[640px]:text-[40px]">{title}</h2>
            <p className="m-0 mt-2 max-w-[48ch] text-[15px]" style={{ color: p.body }}>
              {subtitle}
            </p>
          </div>
          <a href={viewAllHref} className="group flex items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-medium no-underline outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ borderColor: p.line, color: p.title, ...ring }}>
            All {total} products
            <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <ul className="m-0 mt-8 grid list-none auto-rows-[170px] grid-cols-2 gap-3 p-0 @[640px]:auto-rows-[200px] @[860px]:grid-cols-4">
          {categories.map((c, i) => {
            const size = c.size ?? "small";
            const on = hover === c.id;
            const big = size === "large";
            return (
              <motion.li key={c.id} className={cn(SPAN[size], "min-w-0")} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                <a
                  href={c.href ?? "#"}
                  onClick={(e) => {
                    if (onSelect) {
                      e.preventDefault();
                      onSelect(c);
                    }
                  }}
                  onMouseEnter={() => setHover(c.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(c.id)}
                  onBlur={() => setHover(null)}
                  aria-label={`${c.name}, ${c.count} products from ${currency}${c.from}`}
                  className="relative flex h-full w-full overflow-hidden rounded-xl no-underline outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{ background: p.tile, color: p.tileText, ...ring }}
                >
                  {c.image && !broken[c.id] ? (
                    <motion.img src={c.image} alt="" onError={() => setBroken((b) => ({ ...b, [c.id]: true }))} className={cn("pointer-events-none absolute", size === "small" ? "top-[36%] left-3 h-[calc(64%-0.75rem)] w-[calc(100%-1.5rem)] object-contain" : size === "wide" ? "top-[36%] left-3 h-[calc(64%-0.75rem)] w-[calc(100%-1.5rem)] object-contain @[640px]:top-0 @[640px]:right-0 @[640px]:left-auto @[640px]:h-full @[640px]:w-[58%] @[640px]:object-right" : "inset-0 h-full w-full object-cover")} animate={{ scale: on && !reduce ? 1.06 : 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
                  ) : (
                    <span className="absolute right-4 bottom-2 text-[80px] leading-none font-semibold opacity-10" aria-hidden="true">
                      {c.name[0]}
                    </span>
                  )}
                  <span className={cn("relative flex h-full flex-col justify-between p-4 @[640px]:p-5", size === "wide" ? "w-full @[640px]:w-[56%]" : "w-full")}>
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className={cn("block font-semibold tracking-[-0.02em]", big ? "text-[24px] @[640px]:text-[30px]" : "text-[16px] @[640px]:text-[18px]")}>{c.name}</span>
                        <span className="mt-0.5 block text-[12.5px]" style={{ color: p.tileMuted }}>
                          {c.count} products · from {currency}
                          {c.from}
                        </span>
                      </span>
                      {c.badge && (
                        <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap" style={{ background: "var(--foreground)", color: "var(--surface-1)" }}>
                          {c.badge}
                        </span>
                      )}
                    </span>
                    <span className="flex items-end justify-between gap-3">
                      {c.subcategories && (big || size === "wide") ? (
                        <motion.span className="flex flex-wrap gap-1.5" initial={false} animate={{ opacity: on || big ? 1 : 0, y: on || big ? 0 : 6 }} transition={{ duration: reduce ? 0 : 0.25 }}>
                          {c.subcategories.map((s) => (
                            <span key={s} className="rounded-full px-2.5 py-1 text-[11.5px] " style={{ background: "rgba(255,255,255,0.75)", color: p.tileText }}>
                              {s}
                            </span>
                          ))}
                        </motion.span>
                      ) : (
                        <span />
                      )}
                      <motion.span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" animate={{ backgroundColor: on ? "var(--foreground)" : "rgba(255,255,255,0.85)", color: on ? "var(--surface-1)" : "var(--foreground)", rotate: on && !reduce ? -45 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }} aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </motion.span>
                    </span>
                  </span>
                </a>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default CategoryGridBlock;
