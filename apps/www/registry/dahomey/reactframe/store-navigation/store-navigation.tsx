"use client";

/**
 * Store Navigation, from ReactFrame (https://reactframe.com).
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

export interface NavMenu {
  id: string;
  label: string;
  columns: { title: string; links: string[] }[];
  feature?: { title: string; price: string; image: string; tag?: string };
}

export interface StoreNavigationProps {
  store?: string;
  announcement?: string;
  menus?: NavMenu[];
  searchSuggestions?: { title: string; price: string; image?: string }[];
  bagCount?: number;
  wishlistCount?: number;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", bar: "var(--brand-3)", barText: "var(--background)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 68%, transparent)", line: "color-mix(in srgb, var(--foreground) 12%, transparent)", panel: "var(--surface-1)", hover: "color-mix(in srgb, var(--foreground) 6%, transparent)", photo: "var(--foreground)", input: "var(--surface-1)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", scrim: "color-mix(in srgb, var(--foreground) 55%, transparent)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
  light: { bg: "var(--surface-1)", bar: "var(--foreground)", barText: "var(--surface-1)", title: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 45%, transparent)", body: "color-mix(in srgb, var(--foreground) 68%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", panel: "var(--surface-1)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", photo: "var(--surface-2)", input: "var(--background)", buttonBg: "var(--foreground)", buttonText: "var(--surface-1)", scrim: "color-mix(in srgb, var(--foreground) 30%, transparent)", ring: "color-mix(in srgb, var(--foreground) 45%, transparent)" },
};
const MENUS: NavMenu[] = [
  { id: "audio", label: "Audio", columns: [{ title: "Listen", links: ["Wireless earbuds", "Headphones", "Speakers", "Kids' headphones"] }, { title: "Accessories", links: ["Cases & covers", "Ear tips", "Cables", "Chargers"] }], feature: { title: "Wireless Headphones", price: "$129", image: "/demo-media/produits/headphones.webp", tag: "New" } },
  { id: "desk", label: "Desk", columns: [{ title: "Setup", links: ["Laptop stands", "Desk lamps", "Monitor arms", "Organizers"] }, { title: "Write", links: ["Notebooks", "Pens", "Planners", "Sticky notes"] }], feature: { title: "Laptop", price: "$49", image: "/demo-media/produits/laptop.webp", tag: "−45%" } },
  { id: "outdoor", label: "Outdoor", columns: [{ title: "Move", links: ["Running shoes", "Trail gear", "Socks", "Belts"] }, { title: "Carry", links: ["Bottles", "Backpacks", "Tote bags", "Pouches"] }], feature: { title: "Clay Water Jar", price: "$39", image: "/demo-media/produits/jar.webp" } },
  { id: "watches", label: "Watches", columns: [{ title: "Watches", links: ["Minimal", "Field", "Chronograph"] }, { title: "Straps", links: ["Leather", "Mesh", "Nylon"] }], feature: { title: "Minimal Watch", price: "$79", image: "/demo-media/produits/watch.webp", tag: "Best seller" } },
];
const SUGGESTIONS = [
  { title: "Wireless Headphones", price: "$129", image: "/demo-media/produits/headphones.webp" },
  { title: "Minimal Watch", price: "$79", image: "/demo-media/produits/watch.webp" },
  { title: "Carved Stool", price: "$99", image: "/demo-media/produits/stool.webp" },
  { title: "Laptop", price: "$49", image: "/demo-media/produits/laptop.webp" },
  { title: "Instant Camera", price: "$24", image: "/demo-media/produits/camera.webp" },
  { title: "Clay Water Jar", price: "$39", image: "/demo-media/produits/jar.webp" },
];
const TRENDING = ["earbuds", "gift ideas", "desk setup", "sale"];

function Icon({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const I = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  bag: "M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0",
  menu: "M4 7h16M4 12h16M4 17h16",
  x: "M6 6l12 12M18 6 6 18",
};

export function StoreNavigation({ store = "Lagune", announcement = "Free shipping on orders over $50 · 30-day returns", menus = MENUS, searchSuggestions = SUGGESTIONS, bagCount = 2, wishlistCount = 3, theme: themeProp, className }: StoreNavigationProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState<string | null>(null);
  const [searching, setSearching] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [drawer, setDrawer] = React.useState(false);
  const [section, setSection] = React.useState<string | null>(null);
  const [barOpen, setBarOpen] = React.useState(true);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const focusOnce = React.useCallback((el: HTMLButtonElement | null) => el?.focus({ preventScroll: true }), []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      setSearching(false);
      setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  React.useEffect(() => () => void (closeTimer.current && clearTimeout(closeTimer.current)), []);

  const enter = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(id);
    setSearching(false);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };
  const q = query.trim().toLowerCase();
  const results = q ? searchSuggestions.filter((s) => s.title.toLowerCase().includes(q)) : searchSuggestions.slice(0, 3);
  const menu = menus.find((m) => m.id === open);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const iconBtn = cn("relative grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent transition-colors", focus);
  const badge = (n: number) =>
    n > 0 && (
      <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold tabular-nums" style={{ background: p.buttonBg, color: p.buttonText }}>
        {n}
      </span>
    );

  return (
    <section className={cn("@container relative min-h-[560px] w-full overflow-hidden", className)} style={{ background: p.bg, color: p.title }}>
      <AnimatePresence initial={false}>
        {barOpen && (
          <motion.div key="bar" initial={reduce ? false : { height: 0 }} animate={{ height: "auto" }} exit={reduce ? undefined : { height: 0 }} className="overflow-hidden" style={{ background: p.bar, color: p.barText }}>
            <div className="relative flex h-9 items-center justify-center px-10 text-[12.5px] font-medium">
              <span className="truncate">{announcement}</span>
              <button type="button" onClick={() => setBarOpen(false)} aria-label="Dismiss announcement" className={cn("absolute right-3 grid h-6 w-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent", focus)} style={{ color: p.barText, ...ring }}>
                <Icon d={I.x} size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="relative z-30 border-b" style={{ borderColor: p.line, background: p.bg }} onMouseLeave={leave}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 @[640px]:px-8">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className={cn(iconBtn, "-ml-2 @[900px]:hidden")} style={{ color: p.title, ...ring }}>
            <Icon d={I.menu} />
          </button>
          <a href="#" className={cn("rounded text-[18px] font-semibold tracking-[-0.02em] no-underline", focus)} style={{ color: p.title, ...ring }}>
            {store}
          </a>
          <nav aria-label="Main" className="ml-6 hidden h-full items-stretch @[900px]:flex">
            {menus.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-expanded={open === m.id}
                aria-controls={`${uid}-mega`}
                onMouseEnter={() => enter(m.id)}
                onFocus={() => enter(m.id)}
                onClick={() => setOpen((o) => (o === m.id ? null : m.id))}
                className={cn("relative flex cursor-pointer items-center border-0 bg-transparent px-3.5 text-[14px] font-medium", focus)}
                style={{ color: open === m.id ? p.title : p.body, ...ring }}
              >
                {m.label}
                {open === m.id && <motion.span layoutId={reduce ? undefined : `${uid}-u`} className="absolute inset-x-3 bottom-0 h-0.5 rounded-full" style={{ background: p.title }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              </button>
            ))}
            <a href="#" className={cn("flex items-center px-3.5 text-[14px] font-medium no-underline", focus)} style={{ color: "var(--destructive)", ...ring }} onMouseEnter={leave}>
              Sale
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <motion.div className="relative hidden @[640px]:block" animate={{ width: searching ? 280 : 200 }} transition={{ type: "spring", stiffness: 400, damping: 36 }}>
              <label className="flex h-10 items-center gap-2 rounded-full border px-3.5 focus-within:ring-2" style={{ borderColor: searching ? p.title : p.line, background: p.input, color: p.muted, ...ring }}>
                <Icon d={I.search} size={15} />
                <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => (setSearching(true), setOpen(null))} placeholder="Search products" aria-label="Search products" aria-controls={`${uid}-search`} className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13.5px] outline-none" style={{ color: p.title }} />
              </label>
            </motion.div>
            <button type="button" onClick={() => (setSearching(true), setTimeout(() => searchRef.current?.focus(), 0))} aria-label="Search" className={cn(iconBtn, "@[640px]:hidden")} style={{ color: p.title, ...ring }}>
              <Icon d={I.search} />
            </button>
            <button type="button" aria-label="Account" className={cn(iconBtn, "hidden @[480px]:grid")} style={{ color: p.title, ...ring }}>
              <Icon d={I.user} />
            </button>
            <button type="button" aria-label={`Wishlist, ${wishlistCount} items`} className={cn(iconBtn, "hidden @[480px]:grid")} style={{ color: p.title, ...ring }}>
              <Icon d={I.heart} />
              {badge(wishlistCount)}
            </button>
            <button type="button" aria-label={`Bag, ${bagCount} items`} className={iconBtn} style={{ color: p.title, ...ring }}>
              <Icon d={I.bag} />
              {badge(bagCount)}
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <AnimatePresence>
          {menu && (
            <motion.div key="mega" id={`${uid}-mega`} onMouseEnter={() => enter(menu.id)} initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 top-full border-b " style={{ background: p.panel, borderColor: p.line }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={menu.id} initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }} className="mx-auto grid max-w-6xl grid-cols-[1fr_1fr_280px] gap-8 px-8 py-8">
                  {menu.columns.map((c) => (
                    <div key={c.title}>
                      <p className="m-0 text-[11.5px] font-semibold tracking-[0.1em] uppercase" style={{ color: p.muted }}>
                        {c.title}
                      </p>
                      <ul className="m-0 mt-3 flex list-none flex-col gap-1 p-0">
                        {c.links.map((l) => (
                          <li key={l}>
                            <a href="#" className={cn("-ml-2 block rounded-lg px-2 py-1.5 text-[14px] no-underline transition-colors", focus)} style={{ color: p.body, ...ring }} onMouseEnter={(e) => (e.currentTarget.style.background = p.hover)} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                              {l}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {menu.feature && (
                    <a href="#" className={cn("group block overflow-hidden rounded-xl no-underline", focus)} style={{ background: p.photo, color: "var(--foreground)", ...ring }}>
                      <span className="relative block aspect-[4/3] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={menu.feature.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        {menu.feature.tag && <span className="absolute top-3 left-3 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background">{menu.feature.tag}</span>}
                      </span>
                      <span className="flex items-center justify-between px-4 py-3 text-[13.5px]">
                        <span className="font-medium">{menu.feature.title}</span>
                        <span className="text-foreground/60 tabular-nums">{menu.feature.price}</span>
                      </span>
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search panel */}
        <AnimatePresence>
          {searching && (
            <motion.div key="search" id={`${uid}-search`} initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 top-full border-b" style={{ background: p.panel, borderColor: p.line }}>
              <div className="mx-auto max-w-6xl px-4 py-6 @[640px]:px-8">
                <label className="flex h-11 items-center gap-2 rounded-full border px-4 focus-within:ring-2 @[640px]:hidden" style={{ borderColor: p.line, background: p.input, color: p.muted, ...ring }}>
                  <Icon d={I.search} size={15} />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products (mobile)" className="h-full min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none" style={{ color: p.title }} />
                </label>
                <div className="mt-4 flex flex-wrap items-center gap-2 @[640px]:mt-0">
                  <span className="text-[12px]" style={{ color: p.muted }}>
                    Trending
                  </span>
                  {TRENDING.map((t) => (
                    <button key={t} type="button" onClick={() => setQuery(t === "earbuds" ? "earbuds" : t.split(" ")[0])} className={cn("h-8 cursor-pointer rounded-full border px-3 text-[12.5px]", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}>
                      {t}
                    </button>
                  ))}
                  <button type="button" onClick={() => setSearching(false)} className={cn("ml-auto h-8 cursor-pointer rounded-full border-0 bg-transparent px-3 text-[12.5px]", focus)} style={{ color: p.body, ...ring }}>
                    Close
                  </button>
                </div>
                <p className="m-0 mt-5 text-[12px]" style={{ color: p.muted }} aria-live="polite">
                  {q ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${query}”` : "Popular right now"}
                </p>
                <ul className="m-0 mt-2 grid list-none grid-cols-1 gap-2 p-0 @[640px]:grid-cols-3">
                  {results.map((r) => (
                    <motion.li key={r.title} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                      <a href="#" className={cn("flex items-center gap-3 rounded-xl p-2 no-underline transition-colors", focus)} style={{ color: p.title, ...ring }} onMouseEnter={(e) => (e.currentTarget.style.background = p.hover)} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg" style={{ background: p.photo }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {r.image && <img src={r.image} alt="" className="h-full w-full object-cover" />}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13.5px]">
                          {q
                            ? r.title.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "i")).map((part, i) =>
                                part.toLowerCase() === q ? (
                                  <mark key={i} className="rounded bg-transparent font-semibold" style={{ color: p.title, textDecoration: "underline" }}>
                                    {part}
                                  </mark>
                                ) : (
                                  <span key={i} style={{ color: p.body }}>
                                    {part}
                                  </span>
                                ),
                              )
                            : r.title}
                        </span>
                        <span className="text-[13px] tabular-nums" style={{ color: p.muted }}>
                          {r.price}
                        </span>
                      </a>
                    </motion.li>
                  ))}
                  {q && results.length === 0 && (
                    <li className="text-[13.5px]" style={{ color: p.body }}>
                      Nothing found. Try “earbuds” or “desk”.
                    </li>
                  )}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page content behind the menu */}
      <AnimatePresence>{(menu || searching) && <motion.div key="scrim" className="absolute inset-0 z-20" style={{ background: p.scrim, top: 0 }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} onClick={() => (setOpen(null), setSearching(false))} aria-hidden="true" />}</AnimatePresence>
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-12 @[640px]:px-8 @[760px]:grid-cols-2">
        <div>
          <p className="m-0 text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: theme === "dark" ? "var(--brand-3)" : "var(--brand-3)" }}>
            New season
          </p>
          <h2 className="m-0 mt-3 text-[38px] leading-[1] font-semibold tracking-[-0.04em] @[640px]:text-[52px]">Gear for everyday focus</h2>
          <p className="m-0 mt-3 max-w-[36ch] text-[15px]" style={{ color: p.body }}>
            Hover a category above to explore, or search for anything.
          </p>
        </div>
        <div className="aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.photo }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo-media/produits/watch.webp" alt="" className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div key="dscrim" className="absolute inset-0 z-40" style={{ background: p.scrim }} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} onClick={() => setDrawer(false)} aria-hidden="true" />
            <motion.nav key="drawer" aria-label="Menu" className="absolute top-0 bottom-0 left-0 z-50 flex w-[86%] max-w-[360px] flex-col border-r" style={{ background: p.panel, borderColor: p.line }} initial={reduce ? false : { x: "-100%" }} animate={{ x: 0 }} exit={reduce ? undefined : { x: "-100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
              <div className="flex h-16 items-center justify-between border-b px-4" style={{ borderColor: p.line }}>
                <span className="text-[17px] font-semibold">{store}</span>
                <button type="button" ref={focusOnce} onClick={() => setDrawer(false)} aria-label="Close menu" className={iconBtn} style={{ color: p.title, ...ring }}>
                  <Icon d={I.x} />
                </button>
              </div>
              <ul className="m-0 flex-1 list-none overflow-y-auto p-2">
                {menus.map((m) => {
                  const on = section === m.id;
                  return (
                    <li key={m.id} className="border-b" style={{ borderColor: p.line }}>
                      <button type="button" onClick={() => setSection(on ? null : m.id)} aria-expanded={on} className={cn("flex w-full cursor-pointer items-center justify-between border-0 bg-transparent px-3 py-3.5 text-[16px] font-medium", focus)} style={{ color: p.title, ...ring }}>
                        {m.label}
                        <motion.span animate={{ rotate: on ? 45 : 0 }} aria-hidden="true" className="text-[18px] leading-none" style={{ color: p.muted }}>
                          +
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div key="s" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                            <ul className="m-0 list-none px-3 pb-3">
                              {m.columns.flatMap((c) => c.links).map((l) => (
                                <li key={l}>
                                  <a href="#" className={cn("block rounded-lg px-2 py-2 text-[14px] no-underline", focus)} style={{ color: p.body, ...ring }}>
                                    {l}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
                <li>
                  <a href="#" className={cn("block px-3 py-3.5 text-[16px] font-medium no-underline", focus)} style={{ color: "var(--destructive)", ...ring }}>
                    Sale
                  </a>
                </li>
              </ul>
              <div className="flex gap-2 border-t p-4" style={{ borderColor: p.line }}>
                <a href="#" className={cn("flex h-11 flex-1 items-center justify-center gap-2 rounded-full border text-[13.5px] no-underline", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                  <Icon d={I.user} size={16} /> Account
                </a>
                <a href="#" className={cn("flex h-11 flex-1 items-center justify-center gap-2 rounded-full border text-[13.5px] no-underline", focus)} style={{ borderColor: p.line, color: p.title, ...ring }}>
                  <Icon d={I.heart} size={16} /> Wishlist · {wishlistCount}
                </a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}

export default StoreNavigation;
