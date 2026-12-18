"use client";

/**
 * Portfolio Grid Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  image: string;
  client?: string;
  year?: string;
  description?: string;
  /** wide spans two columns, tall spans two rows. */
  size?: "normal" | "wide" | "tall";
  href?: string;
}

export interface PortfolioGridBlockProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: PortfolioItem[];
  /** Show the category filter chips. */
  filters?: boolean;
  /** Open a lightbox with details and next/previous when an item is clicked. */
  lightbox?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", panel: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 82%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 60%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", chip: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", panel: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", scrim: "color-mix(in srgb, var(--foreground) 70%, transparent)" },
};

const DEFAULT_ITEMS: PortfolioItem[] = [
  { id: "casa-lumen", title: "Casa Lumen", category: "Interiors", image: "/demo-media/photos/pervenche.webp", client: "Lumen Studio", year: "2026", size: "wide", description: "A quiet family house in plaster and oak, shot in the last hour of daylight." },
  { id: "run-season", title: "Run Season", category: "Campaigns", image: "/demo-media/photos/cotonou-plage.webp", client: "Stride Co.", year: "2026", size: "tall", description: "Spring running campaign: one athlete, one white set, all motion." },
  { id: "studio-sessions", title: "Studio Sessions", category: "Portraits", image: "/demo-media/photos/ouidah-fresque.webp", client: "Editorial", year: "2025", description: "Natural-light portraits for a magazine series on new designers." },
  { id: "atelier-nord", title: "Atelier Nord", category: "Interiors", image: "/demo-media/photos/abomey-bougainvillier.webp", client: "Nord Atelier", year: "2025", description: "Dining room and stair hall for an architecture practice in Oslo." },
  { id: "equestrian", title: "Equestrian", category: "Campaigns", image: "/demo-media/photos/ouidah-boutique.webp", client: "Halden Riding", year: "2025", size: "wide", description: "Long exposures that keep the horse sharp and the world soft." },
  { id: "quiet-portraits", title: "Quiet Portraits", category: "Portraits", image: "/demo-media/photos/kente-bandes.webp", year: "2025", size: "tall", description: "A personal series about stillness, shot over one winter." },
  { id: "linen-house", title: "Linen House", category: "Interiors", image: "/demo-media/photos/pervenche.webp", client: "Norra", year: "2024", description: "A lookbook set where the room is as much the product as the clothes." },
  { id: "open-water", title: "Open Water", category: "Campaigns", image: "/demo-media/photos/ganvie-mangrove.webp", client: "Tide Swim", year: "2024", description: "Swim campaign built from a single studio set and a lot of water." },
  { id: "velo", title: "Velo", category: "Campaigns", image: "/demo-media/photos/cotonou-fleurs.webp", client: "Velo Club", year: "2024", description: "Panning shots at 1/15 s for a cycling club's season launch." },
];

function Lightbox({ items, index, onClose, onStep, p, reduce }: { items: PortfolioItem[]; index: number; onClose: () => void; onStep: (d: number) => void; p: (typeof PALETTES)["dark"]; reduce: boolean }) {
  const it = items[index];
  const ref = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const [dir, setDir] = React.useState(1);
  React.useEffect(() => {
    ref.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setDir(1);
        onStep(1);
      }
      if (e.key === "ArrowLeft") {
        setDir(-1);
        onStep(-1);
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
    };
  }, [onClose, onStep]);
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !ref.current) return;
    const els = [...ref.current.querySelectorAll<HTMLElement>("button, a[href]")];
    if (!els.length) return;
    if (e.shiftKey && (document.activeElement === els[0] || document.activeElement === ref.current)) {
      e.preventDefault();
      els[els.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === els[els.length - 1]) {
      e.preventDefault();
      els[0].focus();
    }
  };
  const navBtn = "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border text-[16px] outline-none focus-visible:ring-2";
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} style={{ background: p.scrim }} onClick={onClose} onKeyDown={trap}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="relative grid max-h-full w-full max-w-5xl overflow-hidden rounded-xl outline-none sm:grid-cols-[1.6fr_1fr]" style={{ background: p.panel, color: p.text }}>
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[460px]" style={{ background: p.chip }}>
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={it.id}
              src={it.image}
              alt={it.title}
              className="absolute inset-0 h-full w-full object-cover"
              initial={reduce ? false : { opacity: 0, x: 40 * dir }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -40 * dir }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            />
          </AnimatePresence>
        </div>
        <div className="flex flex-col p-6">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] tabular-nums" style={{ color: p.faint }}>
              {index + 1} / {items.length}
            </span>
            <button type="button" onClick={onClose} aria-label="Close" className={navBtn} style={{ borderColor: p.border, background: "transparent", color: p.text, ["--tw-ring-color" as string]: p.ring }}>
              ×
            </button>
          </div>
          <p className="m-0 mt-6 text-[12.5px] font-medium tracking-[0.1em] uppercase" style={{ color: p.faint }}>
            {it.category}
          </p>
          <h3 id={titleId} className="mt-2 mb-0 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">
            {it.title}
          </h3>
          {it.description && (
            <p className="m-0 mt-3 text-[15px] leading-[1.6]" style={{ color: p.muted }}>
              {it.description}
            </p>
          )}
          <dl className="m-0 mt-6 grid grid-cols-2 gap-3 border-t pt-5 text-[13.5px]" style={{ borderColor: p.border }}>
            {it.client && (
              <div>
                <dt style={{ color: p.faint }}>Client</dt>
                <dd className="m-0 mt-0.5">{it.client}</dd>
              </div>
            )}
            {it.year && (
              <div>
                <dt style={{ color: p.faint }}>Year</dt>
                <dd className="m-0 mt-0.5 tabular-nums">{it.year}</dd>
              </div>
            )}
          </dl>
          <div className="mt-auto flex items-center justify-between gap-3 pt-8">
            {it.href ? (
              <a href={it.href} className="rounded text-[14px] font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2" style={{ color: p.text, ["--tw-ring-color" as string]: p.ring }}>
                View project →
              </a>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={() => {
                  setDir(-1);
                  onStep(-1);
                }} aria-label="Previous project" className={navBtn} style={{ borderColor: p.border, background: "transparent", color: p.text, ["--tw-ring-color" as string]: p.ring }}>
                ←
              </button>
              <button type="button" onClick={() => {
                  setDir(1);
                  onStep(1);
                }} aria-label="Next project" className={navBtn} style={{ borderColor: p.border, background: p.on, color: p.onText, ["--tw-ring-color" as string]: p.ring }}>
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function PortfolioGridBlock({
  eyebrow = "Selected work",
  title = "Interiors, campaigns and portraits",
  description = "A small studio for brands that care how things feel. Pick a category, or open any project for the details.",
  items = DEFAULT_ITEMS,
  filters = true,
  lightbox = true,
  theme: themeProp,
  className,
}: PortfolioGridBlockProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [cat, setCat] = React.useState("All");
  const [open, setOpen] = React.useState<number | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const opener = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);
  const cats = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const list = items.filter((i) => cat === "All" || i.category === cat);
  const close = React.useCallback(() => {
    setOpen(null);
    setTimeout(() => opener.current?.focus(), 0);
  }, []);
  const step = React.useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-6xl px-6 py-20 @[640px]:py-24">
        <div className="flex flex-col gap-6 @[860px]:flex-row @[860px]:items-end @[860px]:justify-between">
          <div>
            {eyebrow && <p className="m-0 text-[13px] font-medium tracking-[0.12em] uppercase" style={{ color: p.faint }}>{eyebrow}</p>}
            <h2 className="mt-3 mb-0 max-w-[18ch] text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] @[640px]:text-[44px]">{title}</h2>
            {description && <p className="mt-4 mb-0 max-w-[480px] text-[16px] leading-[1.6]" style={{ color: p.muted }}>{description}</p>}
          </div>
          {filters && cats.length > 2 && (
            <div role="group" aria-label="Filter projects" className="-mx-6 flex gap-1 overflow-x-auto px-6 [scrollbar-width:none] @[860px]:mx-0 @[860px]:px-0 [&::-webkit-scrollbar]:hidden">
              <div className="flex shrink-0 rounded-full p-1" style={{ background: p.chip }}>
                {cats.map((c) => {
                  const on = cat === c;
                  return (
                    <button key={c} type="button" aria-pressed={on} onClick={() => setCat(c)} className="relative h-8 shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-3.5 text-[13px] font-medium whitespace-nowrap outline-none focus-visible:ring-2" style={{ color: on ? p.onText : p.muted, ...ring }}>
                      {on && <motion.span layoutId={`${uid}-cat`} className="absolute inset-0 rounded-full" style={{ background: p.on }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative">{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <LayoutGroup>
          <ul className="m-0 mt-10 grid list-none auto-rows-[200px] grid-cols-1 gap-3 p-0 [grid-auto-flow:dense] @[560px]:grid-cols-2 @[560px]:auto-rows-[220px] @[900px]:grid-cols-3 @[900px]:auto-rows-[240px]">
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((it, i) => (
                <motion.li
                  key={it.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  className={cn(it.size === "wide" && "@[560px]:col-span-2", it.size === "tall" && "@[560px]:row-span-2")}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      if (!lightbox) return;
                      opener.current = e.currentTarget;
                      setOpen(i);
                    }}
                    aria-haspopup={lightbox ? "dialog" : undefined}
                    className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-xl border-0 p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    style={{ background: p.chip, ...ring }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-background @[640px]:p-5">
                      <span className="min-w-0">
                        <span className="block text-[11.5px] font-medium tracking-[0.1em] text-background/70 uppercase">{it.category}</span>
                        <span className="mt-1 block truncate text-[17px] font-semibold tracking-[-0.01em]">{it.title}</span>
                        <span className="block max-h-0 overflow-hidden text-[13px] text-background/75 transition-[max-height,margin] duration-300 group-hover:mt-1 group-hover:max-h-6 group-focus-visible:mt-1 group-focus-visible:max-h-6">
                          {[it.client, it.year].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 translate-y-2 items-center justify-center rounded-full bg-surface-1 text-[15px] text-foreground opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                        ↗
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      </div>
      {mounted &&
        createPortal(
          <AnimatePresence>{open !== null && list[open] && <Lightbox key="lightbox" items={list} index={open} onClose={close} onStep={step} p={p} reduce={reduce} />}</AnimatePresence>,
          document.body,
        )}
    </section>
  );
}

export default PortfolioGridBlock;
