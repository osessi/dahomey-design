"use client";

/**
 * Photo Review Gallery, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PhotoReview {
  id: string;
  image: string;
  /** CSS object-position, to frame the subject. */
  focus?: string;
  /** Zoom into the photo (1 = as is). */
  zoom?: number;
  /** Optional CSS filter, e.g. a warmer phone camera. */
  tone?: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  verified: boolean;
  helpful: number;
}
export interface PhotoReviewGalleryProps {
  product?: string;
  photos?: PhotoReview[];
  /** Total customer photos, shown in the heading (defaults to photos.length). */
  total?: number;
  onHelpful?: (photo: PhotoReview) => void;
  onUpload?: (files: File[]) => void;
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
    tile: "var(--foreground)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 86%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    scrim: "color-mix(in srgb, var(--foreground) 88%, transparent)",
  },
};

const W = "/demo/blocks/product-detail";
const PHOTOS: PhotoReview[] = [
  { id: "p1", image: "/demo-media/produits/watch.webp", author: "Romaric H.", rating: 5, date: "Oct 28", text: "Even nicer in person. The matte case doesn’t show fingerprints at all.", verified: true, helpful: 41 },
  { id: "p2", image: "/demo-media/produits/watch.webp", focus: "50% 40%", zoom: 1.35, tone: "sepia(0.18) saturate(1.1)", author: "Prisca A.", rating: 5, date: "Oct 21", text: "Close-up of the dial. The indices catch the light really nicely.", verified: true, helpful: 18 },
  { id: "p3", image: "/demo-media/produits/watch.webp", tone: "brightness(0.96) contrast(1.05)", author: "Armel D.", rating: 4, date: "Oct 19", text: "Strap is stiff for the first week, then it softens up. Size is perfect on a small wrist.", verified: true, helpful: 12 },
  { id: "p4", image: "/demo-media/produits/watch.webp", focus: "50% 30%", zoom: 1.2, author: "Habib L.", rating: 5, date: "Oct 12", text: "Wore it to a wedding and got three compliments. Worth it at the sale price.", verified: false, helpful: 9 },
  {
    id: "p5",
    image: "/demo-media/produits/watch.webp",
    focus: "55% 50%",
    zoom: 1.6,
    tone: "hue-rotate(-8deg) saturate(1.15)",
    author: "Diane T.",
    rating: 4,
    date: "Oct 3",
    text: "Crown is small but easy to set. Wish it came with a second strap.",
    verified: true,
    helpful: 7,
  },
  { id: "p6", image: "/demo-media/produits/watch.webp", focus: "50% 70%", zoom: 1.5, tone: "grayscale(0.2) contrast(1.08)", author: "Eric H.", rating: 5, date: "Sep 26", text: "Buckle detail. Solid, no rattle, the leather smells great.", verified: true, helpful: 5 },
];

function Stars({ value, color, empty }: { value: number; color: string; empty: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i <= value ? color : empty}>
          <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" />
        </svg>
      ))}
    </span>
  );
}
function Photo({ ph, className }: { ph: PhotoReview; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- plain img keeps the block framework-agnostic
    <img src={ph.image} alt={`Photo by ${ph.author}`} width={900} height={900} className={cn("h-full w-full object-cover", className)} style={{ objectPosition: ph.focus ?? "50% 50%", transform: `scale(${ph.zoom ?? 1})`, filter: ph.tone }} />
  );
}

export function PhotoReviewGallery({ product = "Minimal Watch", photos = PHOTOS, total, onHelpful, onUpload, theme: themeProp, className }: PhotoReviewGalleryProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [filter, setFilter] = React.useState<"all" | "five" | "verified">("all");
  const [open, setOpen] = React.useState<number | null>(null);
  const [dir, setDir] = React.useState(1);
  const [voted, setVoted] = React.useState<string[]>([]);
  const [uploads, setUploads] = React.useState<{ id: string; url: string; name: string }[]>([]);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);

  const list = photos.filter((x) => filter === "all" || (filter === "five" ? x.rating === 5 : x.verified));
  const cur = open !== null ? list[open] : null;
  const count = total ?? photos.length;

  const go = React.useCallback(
    (d: number) => {
      if (open === null) return;
      setDir(d);
      setOpen((open + d + list.length) % list.length);
    },
    [open, list.length],
  );
  const close = React.useCallback(() => {
    setOpen(null);
    setTimeout(() => openerRef.current?.focus(), 0);
  }, []);
  React.useEffect(() => {
    if (open === null) return;
    const t = setTimeout(() => dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go, close]);
  // Free the preview URLs when the block unmounts (single removals free their own).
  const urlsRef = React.useRef<string[]>([]);
  React.useEffect(() => () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const show = (i: number, el: HTMLElement) => {
    openerRef.current = el;
    setDir(1);
    setOpen(i);
  };
  const onDrag = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const shown = list.slice(0, 5);
  const more = list.length - shown.length;

  return (
    <section
      aria-labelledby={`${uid}-h`}
      className={cn("relative min-h-[640px] w-full overflow-hidden px-4 py-12 sm:px-8", className)}
      style={{ background: p.bg, color: p.title, "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.bg } as React.CSSProperties}
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[13px]" style={{ color: p.muted }}>
              {product}
            </p>
            <h2 id={`${uid}-h`} className="m-0 mt-1 text-[26px] font-semibold tracking-[-0.02em]">
              Customer photos <span style={{ color: p.muted }}>({count})</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div role="radiogroup" aria-label="Show" className="flex rounded-full border p-0.5" style={{ borderColor: p.line }}>
              {(
                [
                  ["all", "All"],
                  ["five", "5 stars"],
                  ["verified", "Verified"],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={filter === k}
                  onClick={() => setFilter(k)}
                  className={cn("h-8 cursor-pointer rounded-full border-0 px-3.5 text-[12.5px] font-medium", focus)}
                  style={filter === k ? { background: p.buttonBg, color: p.buttonText } : { background: "transparent", color: p.body }}
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={cn("flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold", focus)}
              style={{ borderColor: p.line, background: "transparent", color: p.title }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
              Add your photos
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])].slice(0, 4);
                if (!files.length) return;
                onUpload?.(files);
                const added = files.map((f, i) => ({ id: `${f.name}-${i}-${Date.now()}`, url: URL.createObjectURL(f), name: f.name }));
                urlsRef.current.push(...added.map((a) => a.url));
                setUploads((u) => [...u, ...added].slice(-4));
                e.target.value = "";
              }}
            />
          </div>
        </div>

        {/* Mosaic */}
        <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4 sm:grid-rows-2">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((ph, i) => (
              <motion.li
                key={ph.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className={cn("relative", i === 0 && "col-span-2 row-span-2")}
              >
                <button
                  type="button"
                  onClick={(e) => show(i, e.currentTarget)}
                  aria-label={`Open photo by ${ph.author}, ${ph.rating} stars`}
                  className={cn("group block aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl border-0 p-0", focus)}
                  style={{ background: p.tile }}
                >
                  <span className="block h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
                    <Photo ph={ph} />
                  </span>
                  {i === 0 && (
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-foreground/70 to-transparent p-4 pt-10 text-left text-background">
                      <span className="min-w-0">
                        <Stars value={ph.rating} color="var(--primary)" empty="rgba(255,255,255,0.3)" />
                        <span className="mt-1 line-clamp-2 block text-[13.5px] leading-[1.4]">“{ph.text}”</span>
                      </span>
                    </span>
                  )}
                  {i === shown.length - 1 && more > 0 && <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-foreground/55 text-[20px] font-semibold text-background">+{more}</span>}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {!list.length && (
          <p className="m-0 mt-6 rounded-xl border px-4 py-10 text-center text-[14px]" style={{ borderColor: p.line, color: p.muted }}>
            No photos match yet.
          </p>
        )}

        <AnimatePresence initial={false}>
          {uploads.length > 0 && (
            <motion.div initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduce ? undefined : { opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="mt-5 rounded-xl border p-4" style={{ borderColor: p.line, background: p.card }}>
                <p className="m-0 text-[13px] font-medium">Your photos · ready to post with your review</p>
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                  {uploads.map((u) => (
                    <li key={u.id} className="relative h-20 w-20 overflow-hidden rounded-xl" style={{ background: p.tile }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file */}
                      <img src={u.url} alt={u.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(u.url);
                          setUploads((v) => v.filter((x) => x.id !== u.id));
                        }}
                        aria-label={`Remove ${u.name}`}
                        className={cn("absolute top-1 right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground/70 text-[13px] text-background", focus)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {cur && open !== null && (
          <motion.div
            className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-6"
            style={{ background: p.scrim }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Photo ${open + 1} of ${list.length}`}
              initial={reduce ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduce ? undefined : { scale: 0.96, opacity: 0 }}
              className="grid max-h-full w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
              style={{ background: p.card }}
            >
              <div className="relative aspect-square overflow-hidden md:aspect-auto md:min-h-[460px]" style={{ background: p.tile }}>
                <AnimatePresence initial={false} custom={dir} mode="popLayout">
                  <motion.div
                    key={cur.id}
                    custom={dir}
                    className="absolute inset-0"
                    initial={reduce ? false : { x: dir * 60, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={reduce ? undefined : { x: dir * -60, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    drag={reduce ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.4}
                    onDragEnd={onDrag}
                  >
                    <Photo ph={cur} className="pointer-events-none select-none" />
                  </motion.div>
                </AnimatePresence>
                {list.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous photo"
                      className={cn("absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground/55 text-[18px] text-background", focus)}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next photo"
                      className={cn("absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground/55 text-[18px] text-background", focus)}
                    >
                      ›
                    </button>
                  </>
                )}
                <span className="absolute bottom-3 left-3 rounded-full bg-foreground/60 px-2.5 py-1 text-[12px] text-background tabular-nums" aria-live="polite">
                  {open + 1} / {list.length}
                </span>
              </div>
              <div className="flex flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="m-0 text-[15px] font-semibold">{cur.author}</p>
                    <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.muted }}>
                      {cur.date}
                      {cur.verified && <span style={{ color: p.accent }}> · ✓ Verified purchase</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-autofocus
                    onClick={close}
                    aria-label="Close"
                    className={cn("flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 text-[20px]", focus)}
                    style={{ background: p.ghost, color: p.title }}
                  >
                    ×
                  </button>
                </div>
                <div className="mt-4">
                  <Stars value={cur.rating} color={p.star} empty={p.line} />
                  <p className="m-0 mt-2 text-[15px] leading-[1.6]">{cur.text}</p>
                </div>
                <button
                  type="button"
                  disabled={voted.includes(cur.id)}
                  onClick={() => {
                    setVoted((v) => [...v, cur.id]);
                    onHelpful?.(cur);
                  }}
                  className={cn("mt-5 h-9 cursor-pointer self-start rounded-full border px-4 text-[13px] disabled:cursor-default", focus)}
                  style={voted.includes(cur.id) ? { borderColor: "transparent", background: p.ghost, color: p.accent } : { borderColor: p.line, background: "transparent", color: p.title }}
                >
                  {voted.includes(cur.id) ? `✓ Helpful (${cur.helpful + 1})` : `Helpful (${cur.helpful})`}
                </button>
                <ul className="m-0 mt-auto flex list-none gap-1.5 overflow-x-auto p-0 pt-6 [scrollbar-width:none]" aria-label="All photos">
                  {list.map((ph, i) => (
                    <li key={ph.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setDir(i > open ? 1 : -1);
                          setOpen(i);
                        }}
                        aria-label={`Photo ${i + 1} by ${ph.author}`}
                        aria-current={i === open ? "true" : undefined}
                        className={cn("block h-14 w-14 cursor-pointer overflow-hidden rounded-lg border-2 p-0", focus)}
                        style={{ borderColor: i === open ? p.accent : "transparent", background: p.tile, opacity: i === open ? 1 : 0.6 }}
                      >
                        <Photo ph={ph} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
