"use client";

/**
 * Icon Category Nav, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type IconName = "spark" | "headphones" | "watch" | "laptop" | "lamp" | "bag" | "shoe" | "mountain" | "mug" | "gift" | "tag";
export interface NavCategory {
  id: string;
  name: string;
  icon: IconName;
  count: number;
  subcategories?: string[];
  highlight?: boolean;
}

export interface IconCategoryNavProps {
  store?: string;
  categories?: NavCategory[];
  defaultCategory?: string;
  onSelect?: (category: NavCategory) => void;
  onSubcategory?: (category: NavCategory, sub: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", card: "var(--surface-2)", hover: "color-mix(in srgb, var(--foreground) 6%, transparent)", menu: "var(--surface-1)", accent: "var(--brand-3)", accentText: "var(--surface-1)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", ring: "color-mix(in srgb, var(--foreground) 55%, transparent)" },
  light: { bg: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 62%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--background)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", menu: "var(--surface-1)", accent: "var(--brand-3)", accentText: "var(--surface-1)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};

const CATEGORIES: NavCategory[] = [
  { id: "new", name: "New in", icon: "spark", count: 18, subcategories: ["This week", "Restocks", "Coming soon"] },
  { id: "audio", name: "Audio", icon: "headphones", count: 24, subcategories: ["Headphones", "Earbuds", "Speakers", "Cables & cases"] },
  { id: "watches", name: "Watches", icon: "watch", count: 9, subcategories: ["Leather", "Steel", "Straps"] },
  { id: "desk", name: "Desk", icon: "laptop", count: 31, subcategories: ["Stands", "Notebooks", "Organisers", "Mats"] },
  { id: "lighting", name: "Lighting", icon: "lamp", count: 12, subcategories: ["Desk lamps", "Clip lights", "Bulbs"] },
  { id: "bags", name: "Bags", icon: "bag", count: 16, subcategories: ["Backpacks", "Totes", "Pouches"] },
  { id: "running", name: "Running", icon: "shoe", count: 14, subcategories: ["Road", "Trail", "Socks"] },
  { id: "outdoor", name: "Outdoor", icon: "mountain", count: 22, subcategories: ["Bottles", "Shells", "Camp"] },
  { id: "home", name: "Home", icon: "mug", count: 27, subcategories: ["Mugs", "Throws", "Plants"] },
  { id: "gifts", name: "Gifts", icon: "gift", count: 40, subcategories: ["Under $50", "For runners", "Gift cards"] },
  { id: "sale", name: "Sale", icon: "tag", count: 33, subcategories: ["Up to 30% off", "Last sizes", "Bundles"], highlight: true },
];

// Each icon has its own little hover move.
const ICONS: Record<IconName, { paths: string[]; hover: Variants["hover"] }> = {
  spark: { paths: ["M12 3c.5 4.3 2.7 6.5 7 7-4.3.5-6.5 2.7-7 7-.5-4.3-2.7-6.5-7-7 4.3-.5 6.5-2.7 7-7Z", "M19 3v3M17.5 4.5h3"], hover: { rotate: 90, scale: 1.1 } },
  headphones: { paths: ["M4 15v-3a8 8 0 0 1 16 0v3", "M4 15h3v5H5a1 1 0 0 1-1-1zM20 15h-3v5h2a1 1 0 0 0 1-1z"], hover: { y: [0, -2, 0, -1, 0], transition: { duration: 0.5 } } },
  watch: { paths: ["M8 7V3h8v4M8 17v4h8v-4", "M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11ZM12 9.5V12l1.8 1.2"], hover: { rotate: [0, -12, 10, -6, 0], transition: { duration: 0.6 } } },
  laptop: { paths: ["M5 6h14v9H5z", "M3 18h18l-1.5-3h-15z"], hover: { y: -2, scale: 1.06 } },
  lamp: { paths: ["M7 21h10M12 21v-8l5-6", "M14 4l5 3-2 3-5-3z", "M17.5 10.5 19 13"], hover: { rotate: [0, -8, 0], transition: { duration: 0.5 } } },
  bag: { paths: ["M6 8h12l-1 12H7z", "M9 8V6a3 3 0 0 1 6 0v2"], hover: { y: [0, -3, 0], transition: { duration: 0.4 } } },
  shoe: { paths: ["M3 16c0-3 1-7 2-9 2 1 4 1 6 0 1 3 4 5 8 6a2 2 0 0 1 2 2v1z", "M3 16v2h18v-2"], hover: { x: [0, 3, 0], rotate: [0, -6, 0], transition: { duration: 0.45 } } },
  mountain: { paths: ["m3 19 6-10 4 6 2-3 6 7z", "M16 6.5a1.5 1.5 0 1 0 0-.01"], hover: { scale: 1.08 } },
  mug: { paths: ["M5 8h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z", "M16 10h1.5a2.5 2.5 0 0 1 0 5H16", "M9 3c-.8 1 .8 2 0 3M12 3c-.8 1 .8 2 0 3"], hover: { rotate: [0, 6, -4, 0], transition: { duration: 0.5 } } },
  gift: { paths: ["M4 10h16v10H4zM3 7h18v3H3zM12 7v13", "M12 7c-2-3-6-3-6 0M12 7c2-3 6-3 6 0"], hover: { scale: [1, 1.12, 0.96, 1.04, 1], transition: { duration: 0.5 } } },
  tag: { paths: ["M3 12V4h8l10 10-8 8z", "M7.5 8.5a1 1 0 1 0 0-.01"], hover: { rotate: [0, -14, 8, 0], transition: { duration: 0.5 } } },
};

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const icon = ICONS[name];
  return (
    <motion.svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" variants={{ rest: { rotate: 0, scale: 1, x: 0, y: 0 }, hover: icon.hover }} style={{ originX: 0.5, originY: 0.5 }}>
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </motion.svg>
  );
}

export function IconCategoryNav({ store = "Lagune", categories = CATEGORIES, defaultCategory = "audio", onSelect, onSubcategory, theme: themeProp, className }: IconCategoryNavProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const rowRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const moreRef = React.useRef<HTMLButtonElement>(null);
  const [active, setActive] = React.useState(defaultCategory);
  const [fit, setFit] = React.useState(categories.length);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [sub, setSub] = React.useState<string | null>(null);

  // Priority+ : measure every item once in a hidden row, then show as many as fit and
  // move the rest into More. The active item is always kept visible.
  React.useEffect(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    if (!row || !measure) return;
    const calc = () => {
      const widths = [...measure.children].map((el) => (el as HTMLElement).offsetWidth);
      const moreW = (measure.lastElementChild as HTMLElement | null)?.offsetWidth ?? 80;
      const items = widths.slice(0, -1);
      const avail = row.clientWidth;
      const total = items.reduce((a, b) => a + b, 0);
      if (total <= avail) return setFit(items.length);
      let used = moreW;
      let n = 0;
      for (const w of items) {
        if (used + w > avail) break;
        used += w;
        n++;
      }
      setFit(Math.max(1, n));
    };
    const ro = new ResizeObserver(calc);
    ro.observe(row);
    return () => ro.disconnect();
  }, [categories]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-icon-nav-more]")) setMenuOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        moreRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", key);
    };
  }, [menuOpen]);

  const activeIndex = Math.max(0, categories.findIndex((c) => c.id === active));
  // Keep the active category in the bar: if it would overflow, swap it into the last visible slot.
  const order = categories.map((_, i) => i);
  if (activeIndex >= fit && fit > 0) {
    order.splice(activeIndex, 1);
    order.splice(fit - 1, 0, activeIndex);
  }
  const shown = order.slice(0, fit).map((i) => categories[i]);
  const hidden = order.slice(fit).map((i) => categories[i]);
  const current = categories[activeIndex];

  const choose = (c: NavCategory) => {
    setActive(c.id);
    setSub(null);
    setMenuOpen(false);
    onSelect?.(c);
  };
  const ring = { ["--tw-ring-color" as string]: p.ring } as React.CSSProperties;

  const item = (c: NavCategory, measuring = false) => {
    const on = !measuring && c.id === active;
    return (
      <motion.button
        key={c.id}
        type="button"
        tabIndex={measuring ? -1 : undefined}
        aria-current={on ? "page" : undefined}
        onClick={measuring ? undefined : () => choose(c)}
        initial="rest"
        animate="rest"
        whileHover={reduce || measuring ? undefined : "hover"}
        whileFocus={reduce || measuring ? undefined : "hover"}
        className="relative flex h-[76px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-0 bg-transparent px-3.5 outline-none hover:bg-[var(--h)] focus-visible:ring-2 focus-visible:ring-inset @[640px]:px-4"
        style={{ color: on ? p.title : c.highlight ? p.accent : p.body, ["--h" as string]: p.hover, ...ring }}
      >
        <Icon name={c.icon} />
        <span className="text-[12.5px] font-medium whitespace-nowrap">{c.name}</span>
        {on && <motion.span layoutId={`${uid}-bar`} className="absolute inset-x-3 -bottom-px h-[2px] rounded-full" style={{ background: p.title }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
      </motion.button>
    );
  };

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }}>
      {/* Store bar */}
      <div className="border-b" style={{ borderColor: p.line }}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 @[640px]:px-8">
          <span className="text-[17px] font-semibold">{store}</span>
          <span className="flex items-center gap-4 text-[13px]" style={{ color: p.body }}>
            <span className="hidden @[480px]:inline">Help</span>
            <span>Account</span>
            <span>Cart (2)</span>
          </span>
        </div>
      </div>

      {/* Icon nav */}
      <nav aria-label="Shop by category" className="relative border-b" style={{ borderColor: p.line }}>
        <div className="mx-auto max-w-6xl px-2 @[640px]:px-6">
          {/* Hidden copy used only to measure item widths */}
          <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute flex h-0 overflow-hidden">
            {categories.map((c) => item(c, true))}
            <span className="flex h-[76px] shrink-0 items-center px-4 text-[12.5px] font-medium">More 99</span>
          </div>

          <div ref={rowRef} className="flex items-stretch">
            <ul className="m-0 flex min-w-0 list-none items-stretch overflow-hidden p-0">
              {shown.map((c) => (
                <li key={c.id} className="flex">
                  {item(c)}
                </li>
              ))}
            </ul>
            {hidden.length > 0 && (
              <div className="relative ml-auto flex" data-icon-nav-more>
                <motion.button
                  ref={moreRef}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-controls={`${uid}-more`}
                  onClick={() => setMenuOpen((o) => !o)}
                  initial="rest"
                  animate="rest"
                  whileHover={reduce ? undefined : "hover"}
                  className="flex h-[76px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-0 bg-transparent px-4 outline-none hover:bg-[var(--h)] focus-visible:ring-2 focus-visible:ring-inset"
                  style={{ color: menuOpen ? p.title : p.body, ["--h" as string]: p.hover, ...ring }}
                >
                  <span className="relative">
                    <motion.svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" variants={{ rest: { rotate: 0 }, hover: { rotate: 90 } }} animate={menuOpen ? { rotate: 90 } : undefined}>
                      <circle cx="5" cy="12" r="1.8" />
                      <circle cx="12" cy="12" r="1.8" />
                      <circle cx="19" cy="12" r="1.8" />
                    </motion.svg>
                    <span className="absolute -top-1.5 -right-3 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold" style={{ background: p.title, color: p.bg }}>
                      {hidden.length}
                    </span>
                  </span>
                  <span className="text-[12.5px] font-medium">More</span>
                </motion.button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      id={`${uid}-more`}
                      role="menu"
                      aria-label="More categories"
                      initial={reduce ? false : { opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute top-full right-0 z-30 mt-2 max-h-[min(340px,70vh)] w-[230px] origin-top-right overflow-y-auto overscroll-contain rounded-xl border p-1.5 "
                      style={{ background: p.menu, borderColor: p.line }}
                      onKeyDown={(e) => {
                        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                        e.preventDefault();
                        const els = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
                        const i = els.indexOf(document.activeElement as HTMLElement);
                        els[(i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length]?.focus();
                      }}
                    >
                      {hidden.map((c, i) => (
                        <motion.button
                          key={c.id}
                          type="button"
                          role="menuitem"
                          ref={(el) => {
                            if (i === 0 && el && !el.dataset.f) {
                              el.dataset.f = "1";
                              el.focus({ preventScroll: true });
                            }
                          }}
                          onClick={() => choose(c)}
                          initial={reduce ? false : { opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: reduce ? 0 : 0.03 * i }}
                          className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 text-left text-[13.5px] outline-none hover:bg-[var(--h)] focus-visible:bg-[var(--h)]"
                          style={{ color: c.highlight ? p.accent : p.title, ["--h" as string]: p.hover }}
                        >
                          <Icon name={c.icon} size={18} />
                          <span className="flex-1">{c.name}</span>
                          <span className="text-[11.5px] tabular-nums" style={{ color: p.muted }}>
                            {c.count}
                          </span>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Selected category strip */}
      <div className="mx-auto max-w-6xl px-4 py-7 @[640px]:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current?.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <p className="m-0 text-[12px] tracking-[0.12em] uppercase" style={{ color: p.muted }}>
              {store} / {current?.name}
              {sub ? ` / ${sub}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="m-0 text-[28px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[34px]">{sub ?? current?.name}</h2>
              <span className="text-[14px] tabular-nums" style={{ color: p.body }} aria-live="polite">
                {current?.count} products
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={`${current?.name} subcategories`}>
              {[`All ${current?.name.toLowerCase()}`, ...(current?.subcategories ?? [])].map((s, i) => {
                const on = i === 0 ? sub === null : sub === s;
                return (
                  <motion.button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const next = i === 0 ? null : s;
                      setSub(next);
                      if (next && current) onSubcategory?.(current, next);
                    }}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.04 * i }}
                    className="h-9 cursor-pointer rounded-full border px-4 text-[13px] font-medium outline-none focus-visible:ring-2"
                    style={{ background: on ? p.title : p.chip, borderColor: on ? p.title : "transparent", color: on ? p.bg : p.body, ...ring }}
                  >
                    {s}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
