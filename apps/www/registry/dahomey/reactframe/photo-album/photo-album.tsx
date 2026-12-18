"use client";

/**
 * Photo Album, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { createPortal } from "react-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PhotoAlbumPhoto {
  src: string;
  alt?: string;
  caption?: string;
  date?: string;
}

export type PhotoAlbumTheme = "dark" | "light";

export interface PhotoAlbumProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children" | "title"> {
  photos?: PhotoAlbumPhoto[];
  theme?: PhotoAlbumTheme;
  /** Cover title, repeated on the title page. */
  title?: string;
  subtitle?: string;
  /** Photo shown in the cover window. Defaults to the first photo. */
  coverImage?: string;
  /** Size of one page in px; the album scales down to fit narrower containers. */
  pageWidth?: number;
  pageHeight?: number;
  /** 0–1, how quickly a page settles after it's released. */
  smoothing?: number;
  /** Lift the page a little when the pointer nears its outer edge. */
  peekOnHover?: boolean;
  showLines?: boolean;
  enableLightbox?: boolean;
  /** Start on the first spread instead of the closed cover. */
  startOpen?: boolean;
}

const PALETTES = {
  dark: {
    background: "var(--background)",
    paper: "var(--surface-1)",
    paperEdge: "var(--surface-1)",
    edgeLine: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    ink: "color-mix(in srgb, var(--foreground) 86%, transparent)",
    inkMuted: "color-mix(in srgb, var(--foreground) 42%, transparent)",
    rule: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    cover: "var(--surface-2)",
    coverInk: "color-mix(in srgb, var(--foreground) 88%, transparent)",
    coverRule: "color-mix(in srgb, var(--foreground) 18%, transparent)",
    photoBorder: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    lineColor: "color-mix(in srgb, var(--foreground) 25%, transparent)",
    activeLineColor: "var(--foreground)",
    bookShadow: "var(--foreground) 55%, transparent), var(--foreground) 40%, transparent)",
    leafShadow: "var(--foreground) 35%, transparent)",
    spine: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    shade: "0,0,0",
    lightboxBackground: "color-mix(in srgb, var(--foreground) 95%, transparent)",
    controlColor: "color-mix(in srgb, var(--foreground) 80%, transparent)",
    emptyText: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    emptyBorder: "1.5px dashed color-mix(in srgb, var(--foreground) 15%, transparent)",
  },
  light: {
    background: "var(--background)",
    paper: "var(--background)",
    paperEdge: "var(--surface-3)",
    edgeLine: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    ink: "color-mix(in srgb, var(--foreground) 82%, transparent)",
    inkMuted: "color-mix(in srgb, var(--foreground) 42%, transparent)",
    rule: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    cover: "var(--foreground)",
    coverInk: "rgba(255,255,255,0.9)",
    coverRule: "rgba(255,255,255,0.2)",
    photoBorder: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    lineColor: "color-mix(in srgb, var(--foreground) 20%, transparent)",
    activeLineColor: "var(--foreground)",
    bookShadow: "var(--foreground) 12%, transparent), var(--foreground) 8%, transparent)",
    leafShadow: "var(--foreground) 10%, transparent)",
    spine: "color-mix(in srgb, var(--foreground) 16%, transparent)",
    shade: "0,0,0",
    lightboxBackground: "rgba(255,255,255,0.96)",
    controlColor: "color-mix(in srgb, var(--foreground) 75%, transparent)",
    emptyText: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    emptyBorder: "1.5px dashed color-mix(in srgb, var(--foreground) 15%, transparent)",
  },
} as const;

type Palette = (typeof PALETTES)[PhotoAlbumTheme];

const DEFAULT_PHOTOS: PhotoAlbumPhoto[] = [
  {
    src: "/demo-media/photos/pervenche.webp",
    caption: "First light in the living room",
    date: "Jan",
  },
  { src: "/demo-media/photos/kente-tafi.webp", caption: "Curtains, late spring", date: "Apr" },
  { src: "/demo-media/photos/ganvie-maison.webp", caption: "The long hallway", date: "Feb" },
  { src: "/demo-media/photos/ouidah-tata.webp", caption: "Sunday breakfast", date: "Mar" },
  { src: "/demo-media/photos/ouidah-fresque.webp", caption: "Reading corner", date: "May" },
  { src: "/demo-media/photos/abomey-bougainvillier.webp", caption: "Stairs to the studio", date: "Jun" },
  { src: "/demo-media/photos/kente-variete.webp", caption: "Bath, before guests", date: "Jul" },
  { src: "/demo-media/photos/pervenche.webp", caption: "Kitchen at dusk", date: "Sep" },
  { src: "/demo-media/photos/cotonou-fleurs.webp", caption: "Tea by the window", date: "Oct" },
  { src: "/demo-media/photos/kente-variete.webp", caption: "Last evening in the flat", date: "Dec" },
];

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

type Side = { kind: "cover" } | { kind: "title" } | { kind: "photo"; index: number; page: number } | { kind: "blank" } | { kind: "back" };

/** Leaves of the book: the cover, the photo leaves, and the back cover. Each has a front (right-hand) and a back (left-hand) side. */
function buildLeaves(count: number): { front: Side; back: Side }[] {
  const inner: Side[] = [{ kind: "title" }];
  for (let i = 0; i < count; i++) inner.push({ kind: "photo", index: i, page: i + 1 });
  // The back cover's inside must land on a right-hand page, so the inner run needs an odd length.
  if (inner.length % 2 === 0) inner.push({ kind: "blank" });
  const leaves: { front: Side; back: Side }[] = [{ front: { kind: "cover" }, back: inner[0] }];
  for (let i = 1; i < inner.length; i += 2) leaves.push({ front: inner[i], back: inner[i + 1] });
  leaves.push({ front: { kind: "blank" }, back: { kind: "back" } });
  return leaves;
}

/** Rotation of leaf `i` for a book turned `turned` leaves: 0 lies on the right, 1 lies on the left. */
function leafProgress(i: number, turned: number) {
  return clamp(turned - i, 0, 1);
}

function leafTransform(p: number) {
  // Fixed precision: the same float can print one digit longer on the server than in the browser.
  return `perspective(2400px) rotateY(${(-180 * p).toFixed(3)}deg)`;
}

function leafZ(i: number, p: number, count: number) {
  if (p > 0 && p < 1) return 200;
  return p >= 1 ? 10 + i : 10 + count - i;
}

/** Closed at either end the book is one page wide, so it slides to stay centred. */
function bookShift(turned: number, count: number, pageWidth: number) {
  const front = 1 - clamp(turned, 0, 1);
  const back = clamp(turned - (count - 1), 0, 1);
  return (-front + back) * (pageWidth / 2);
}

function edgeShadow(n: number, dir: 1 | -1, palette: Palette) {
  const layers: string[] = [];
  for (let k = 1; k <= Math.min(n, 5); k++) layers.push(`${dir * k * 1.5}px ${k * 0.5}px 0 ${k % 2 ? palette.paperEdge : palette.edgeLine}`);
  return layers.length ? layers.join(", ") : "none";
}

export function PhotoAlbum({
  photos = DEFAULT_PHOTOS,
  theme: themeProp,
  title = "Quiet Rooms",
  subtitle = "A year at home · 2026",
  coverImage,
  pageWidth = 300,
  pageHeight = 400,
  smoothing = 0.1,
  peekOnHover = true,
  showLines = true,
  enableLightbox = true,
  startOpen = false,
  className,
  ...props
}: PhotoAlbumProps) {
  const theme = useMode(themeProp);
  const palette = PALETTES[theme];
  const leaves = React.useMemo(() => buildLeaves(photos.length), [photos.length]);
  const count = leaves.length;
  const startAt = startOpen ? 1 : 0;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const bookRef = React.useRef<HTMLDivElement>(null);
  const leafRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const frontShadeRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const backShadeRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const leftStackRef = React.useRef<HTMLDivElement>(null);
  const rightStackRef = React.useRef<HTMLDivElement>(null);

  const turnedRef = React.useRef(startAt);
  const restRef = React.useRef(startAt);
  const targetRef = React.useRef(startAt);
  const rafRef = React.useRef<number | null>(null);
  const wakeRef = React.useRef<() => void>(() => {});
  const dragRef = React.useRef({
    active: false,
    moved: false,
    startX: 0,
    startRest: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    photo: null as number | null,
  });

  const [scale, setScale] = React.useState(1);
  const scaleRef = React.useRef(1);
  const [spread, setSpread] = React.useState(startAt);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const lastFocusedRef = React.useRef<HTMLElement | null>(null);

  const optsRef = React.useRef({
    smoothing,
    peekOnHover,
    enableLightbox,
    pageWidth,
    count,
    palette,
  });
  React.useEffect(() => {
    optsRef.current = {
      smoothing,
      peekOnHover,
      enableLightbox,
      pageWidth,
      count,
      palette,
    };
  }, [smoothing, peekOnHover, enableLightbox, pageWidth, count, palette]);

  // Fit the open spread (two pages) into the container.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const s = clamp((el.clientWidth - 32) / (pageWidth * 2), 0.3, 1);
      scaleRef.current = s;
      setScale(s);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageWidth]);

  React.useEffect(() => {
    const paint = (turned: number) => {
      const { count, pageWidth, palette } = optsRef.current;
      leafRefs.current.forEach((el, i) => {
        if (!el) return;
        const p = leafProgress(i, turned);
        el.style.transform = leafTransform(p);
        el.style.zIndex = String(leafZ(i, p, count));
        const front = frontShadeRefs.current[i];
        const back = backShadeRefs.current[i];
        if (front) front.style.opacity = (p < 0.5 ? p * 1.1 : 0).toFixed(3);
        if (back) back.style.opacity = (p > 0.5 ? (1 - p) * 1.1 : 0).toFixed(3);
        // Swap faces at the fold ourselves: backface-visibility alone isn't honoured by every WebKit renderer.
        const lift = p > 0 && p < 1 ? palette.leafShadow : "none";
        if (front?.parentElement) {
          front.parentElement.style.visibility = p < 0.5 ? "visible" : "hidden";
          front.parentElement.style.boxShadow = lift;
        }
        if (back?.parentElement) {
          back.parentElement.style.visibility = p < 0.5 ? "hidden" : "visible";
          back.parentElement.style.boxShadow = lift;
        }
      });
      if (bookRef.current) bookRef.current.style.transform = `translateX(${bookShift(turned, count, pageWidth).toFixed(2)}px)`;
      const onLeft = Math.floor(turned);
      // One base shadow per side that holds pages; the leaves themselves only cast one while they're in the air.
      const withBase = (edges: string, has: boolean) => (has ? (edges === "none" ? palette.bookShadow : `${edges}, ${palette.bookShadow}`) : "none");
      if (leftStackRef.current) leftStackRef.current.style.boxShadow = withBase(edgeShadow(onLeft - 1, -1, palette), turned >= 0.5);
      if (rightStackRef.current) rightStackRef.current.style.boxShadow = withBase(edgeShadow(count - Math.ceil(turned) - 1, 1, palette), turned <= count - 0.5);
    };

    const tick = () => {
      const drag = dragRef.current;
      const k = drag.active && drag.moved ? 0.32 : optsRef.current.smoothing;
      const diff = targetRef.current - turnedRef.current;
      turnedRef.current += diff * k;
      const settled = Math.abs(targetRef.current - turnedRef.current) < 0.0008 && !drag.active;
      if (settled) turnedRef.current = targetRef.current;
      paint(turnedRef.current);
      rafRef.current = settled ? null : requestAnimationFrame(tick);
    };

    wakeRef.current = () => {
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
    };
    paint(turnedRef.current);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [count]);

  const goTo = React.useCallback((next: number) => {
    const clamped = clamp(Math.round(next), 0, optsRef.current.count);
    restRef.current = clamped;
    targetRef.current = clamped;
    setSpread(clamped);
    wakeRef.current();
  }, []);

  // Pointer: drag to turn, tap a photo for the lightbox, tap a page to turn it, hover an outer edge to peek.
  React.useEffect(() => {
    const el = bookRef.current?.parentElement;
    if (!el) return;

    const pageW = () => optsRef.current.pageWidth * scaleRef.current;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const photoEl = (e.target as HTMLElement).closest<HTMLElement>("[data-photo-index]");
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startRest: restRef.current,
        lastX: e.clientX,
        lastT: e.timeStamp,
        velocity: 0,
        photo: photoEl ? Number(photoEl.dataset.photoIndex) : null,
      };
      el.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (drag.active) {
        const dx = e.clientX - drag.startX;
        if (!drag.moved && Math.abs(dx) > 6) {
          drag.moved = true;
          el.style.cursor = "grabbing";
        }
        if (drag.moved) {
          const dt = Math.max(e.timeStamp - drag.lastT, 1);
          drag.velocity = drag.velocity * 0.6 + ((e.clientX - drag.lastX) / dt) * 0.4;
          drag.lastX = e.clientX;
          drag.lastT = e.timeStamp;
          const { count } = optsRef.current;
          const lo = Math.max(0, drag.startRest - 1);
          const hi = Math.min(count, drag.startRest + 1);
          targetRef.current = clamp(drag.startRest - dx / (pageW() * 1.6), lo, hi);
          wakeRef.current();
        }
        return;
      }
      if (e.pointerType !== "mouse" || !optsRef.current.peekOnHover) return;
      // Peek: the outer 16% of an open page lifts that page a little.
      const book = bookRef.current?.getBoundingClientRect();
      if (!book) return;
      const rest = restRef.current;
      const { count } = optsRef.current;
      const w = pageW();
      const spineX = book.left + w;
      const x = e.clientX - spineX;
      let peek = 0;
      if (rest < count && x > w * 0.84 && x < w) peek = rest === 0 ? 0.035 : 0.06;
      else if (rest > 0 && x < -w * 0.84 && x > -w) peek = rest === count ? -0.035 : -0.06;
      const nextTarget = rest + peek;
      if (nextTarget !== targetRef.current) {
        targetRef.current = nextTarget;
        wakeRef.current();
      }
    };

    const onUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active) return;
      drag.active = false;
      el.style.cursor = "";
      if (drag.moved) {
        // A flick finishes the turn even when the page hasn't crossed halfway.
        const flick = clamp(-drag.velocity * 0.35, -0.45, 0.45);
        goTo(targetRef.current + flick);
        return;
      }
      const { enableLightbox } = optsRef.current;
      if (drag.photo !== null && enableLightbox) {
        setLightboxIndex(drag.photo);
        return;
      }
      const book = bookRef.current?.getBoundingClientRect();
      if (!book) return;
      const spineX = book.left + pageW();
      goTo(restRef.current + (e.clientX >= spineX ? 1 : -1));
    };

    const onLeave = () => {
      if (dragRef.current.active) return;
      if (targetRef.current !== restRef.current) {
        targetRef.current = restRef.current;
        wakeRef.current();
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [goTo]);

  React.useEffect(() => {
    if (lightboxIndex === null) {
      lastFocusedRef.current?.focus();
      lastFocusedRef.current = null;
      return;
    }
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex !== null]);

  React.useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));
      else if (e.key === "ArrowLeft") setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
      else if (e.key === "Tab") {
        const focusables = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, photos.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (lightboxIndex !== null) return;
    if (e.key === "ArrowRight") goTo(restRef.current + 1);
    else if (e.key === "ArrowLeft") goTo(restRef.current - 1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(count);
    else return;
    e.preventDefault();
  };

  if (photos.length === 0) {
    return (
      <div
        className={cn("flex h-full w-full items-center justify-center rounded-xl", className)}
        style={{
          minHeight: 300,
          background: palette.background,
          border: palette.emptyBorder,
        }}
        {...props}
      >
        <span className="text-center text-sm leading-[1.6]" style={{ color: palette.emptyText }}>
          Add photos
        </span>
      </div>
    );
  }

  const cover = coverImage ?? photos[0].src;
  const renderSide = (side: Side, align: "left" | "right") => {
    const spineShadow = align === "right" ? `linear-gradient(90deg, ${palette.spine} 0%, transparent 9%)` : `linear-gradient(270deg, ${palette.spine} 0%, transparent 9%)`;
    if (side.kind === "cover" || side.kind === "back") {
      const isFront = side.kind === "cover";
      return (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: palette.cover,
            borderRadius: align === "right" ? "2px 4px 4px 2px" : "4px 2px 2px 4px",
          }}
        >
          {/* linen weave */}
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, color-mix(in srgb, var(--foreground) 25%, transparent) 0 1px, transparent 1px 3px)",
            }}
          />
          <div className="absolute" style={{ inset: 14, border: `1px solid ${palette.coverRule}` }} />
          {isFront ? (
            <div className="absolute flex flex-col items-center" style={{ inset: 14, paddingTop: 40 }}>
              <div
                className="overflow-hidden"
                style={{
                  width: "62%",
                  aspectRatio: "4 / 5",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12), var(--foreground) 45%, transparent)",
                }}
              >
                <img src={cover} alt="" draggable={false} className="pointer-events-none block h-full w-full object-cover select-none" />
              </div>
              <div
                className="mt-7 text-center font-light tracking-[0.02em]"
                style={{
                  color: palette.coverInk,
                  fontSize: 26,
                  lineHeight: 1.1,
                }}
              >
                {title}
              </div>
              <div
                className="mt-2 text-center uppercase"
                style={{
                  color: palette.coverInk,
                  opacity: 0.55,
                  fontSize: 9.5,
                  letterSpacing: "0.22em",
                }}
              >
                {subtitle}
              </div>
            </div>
          ) : (
            <div
              className="absolute inset-x-0 bottom-9 text-center uppercase"
              style={{
                color: palette.coverInk,
                opacity: 0.4,
                fontSize: 9,
                letterSpacing: "0.3em",
              }}
            >
              {photos.length} photographs
            </div>
          )}
          <div
            className="absolute inset-0"
            style={{
              background: align === "right" ? "linear-gradient(90deg, color-mix(in srgb, var(--foreground) 35%, transparent) 0%, transparent 6%)" : "linear-gradient(270deg, color-mix(in srgb, var(--foreground) 35%, transparent) 0%, transparent 6%)",
            }}
          />
        </div>
      );
    }
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          background: palette.paper,
          borderRadius: align === "right" ? "0 3px 3px 0" : "3px 0 0 3px",
        }}
      >
        {side.kind === "title" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
            <div style={{ width: 28, height: 1, background: palette.rule }} />
            <div className="mt-6 font-light" style={{ color: palette.ink, fontSize: 24, lineHeight: 1.15 }}>
              {title}
            </div>
            <div
              className="mt-2 uppercase"
              style={{
                color: palette.inkMuted,
                fontSize: 9.5,
                letterSpacing: "0.22em",
              }}
            >
              {subtitle}
            </div>
            <div className="mt-6" style={{ width: 28, height: 1, background: palette.rule }} />
            <div
              className="absolute inset-x-0 bottom-8 tabular-nums"
              style={{
                color: palette.inkMuted,
                fontSize: 10,
                letterSpacing: "0.12em",
              }}
            >
              {String(photos.length).padStart(2, "0")} PHOTOGRAPHS
            </div>
          </div>
        )}
        {side.kind === "photo" && (
          <div className="absolute flex flex-col" style={{ inset: "26px 24px 22px" }}>
            <div
              data-photo-index={side.index}
              className="relative min-h-0 flex-1 overflow-hidden"
              style={{
                boxShadow: `0 0 0 1px ${palette.photoBorder}, 0 4px 14px rgba(0,0,0,${theme === "dark" ? 0.4 : 0.12})`,
                cursor: enableLightbox ? "zoom-in" : undefined,
              }}
            >
              <img
                src={photos[side.index].src}
                alt={photos[side.index].alt || photos[side.index].caption || ""}
                draggable={false}
                className="pointer-events-none block h-full w-full object-cover select-none"
              />
            </div>
            <div className="mt-3.5 flex items-baseline justify-between gap-3">
              <span className="truncate" style={{ color: palette.ink, fontSize: 11.5 }}>
                {photos[side.index].caption}
              </span>
              {photos[side.index].date && (
                <span
                  className="shrink-0 uppercase tabular-nums"
                  style={{
                    color: palette.inkMuted,
                    fontSize: 9.5,
                    letterSpacing: "0.16em",
                  }}
                >
                  {photos[side.index].date}
                </span>
              )}
            </div>
            <div
              className="mt-2.5 tabular-nums"
              style={{
                color: palette.inkMuted,
                fontSize: 9.5,
                letterSpacing: "0.12em",
                textAlign: align === "right" ? "right" : "left",
              }}
            >
              {String(side.page).padStart(2, "0")}
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0" style={{ background: spineShadow }} />
      </div>
    );
  };

  const shade = palette.shade;
  const lines = Array.from({ length: count + 1 }, (_, i) => i);
  const status = spread === 0 ? "Front cover" : spread === count ? "Back cover" : `Spread ${spread} of ${count - 1}`;

  return (
    <div
      ref={rootRef}
      className={cn("relative flex w-full flex-col items-center justify-center overflow-hidden outline-none", className)}
      style={{
        background: palette.background,
        minHeight: pageHeight * scale + (showLines ? 140 : 80),
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="photo album"
      aria-label={title}
      onKeyDown={onKeyDown}
      {...props}
    >
      <span className="sr-only" aria-live="polite">
        {status}
      </span>

      <div className="relative" style={{ width: pageWidth * 2 * scale, height: pageHeight * scale }}>
        <div
          className="absolute top-0 left-0 cursor-grab touch-pan-y select-none"
          style={{
            width: pageWidth * 2,
            height: pageHeight,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          <div
            ref={bookRef}
            className="absolute inset-0"
            style={{
              transform: `translateX(${bookShift(startAt, count, pageWidth).toFixed(2)}px)`,
            }}
          >
            {/* page stacks: thin offset edges, one per unturned leaf */}
            <div ref={leftStackRef} className="absolute top-0 left-0 transition-shadow duration-300" style={{ width: pageWidth, height: pageHeight, borderRadius: 3 }} />
            <div
              ref={rightStackRef}
              className="absolute top-0 transition-shadow duration-300"
              style={{
                left: pageWidth,
                width: pageWidth,
                height: pageHeight,
                borderRadius: 3,
              }}
            />

            {leaves.map((leaf, i) => {
              const p = leafProgress(i, startAt);
              return (
                <div
                  key={i}
                  ref={(el) => {
                    leafRefs.current[i] = el;
                  }}
                  className="absolute top-0"
                  style={{
                    left: pageWidth,
                    width: pageWidth,
                    height: pageHeight,
                    transformOrigin: "0 50%",
                    transformStyle: "preserve-3d",
                    transform: leafTransform(p),
                    zIndex: leafZ(i, p, count),
                  }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      visibility: p < 0.5 ? "visible" : "hidden",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      borderRadius: 3,
                    }}
                  >
                    {renderSide(leaf.front, "right")}
                    <div
                      ref={(el) => {
                        frontShadeRefs.current[i] = el;
                      }}
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: 0,
                        background: `linear-gradient(90deg, rgba(${shade},0.05) 0%, rgba(${shade},0.45) 100%)`,
                      }}
                    />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{
                      transform: "rotateY(180deg)",
                      visibility: p < 0.5 ? "hidden" : "visible",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      borderRadius: 3,
                    }}
                  >
                    {renderSide(leaf.back, "left")}
                    <div
                      ref={(el) => {
                        backShadeRefs.current[i] = el;
                      }}
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: 0,
                        background: `linear-gradient(270deg, rgba(${shade},0.05) 0%, rgba(${shade},0.4) 100%)`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showLines && (
        <div className="mt-12 flex items-center justify-center gap-1.5" style={{ height: 24 }}>
          {lines.map((i) => {
            const isActive = i === spread;
            return (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={i === 0 ? "Front cover" : i === count ? "Back cover" : `Spread ${i}`}
                aria-current={isActive ? "true" : undefined}
                className="flex h-6 cursor-pointer items-center justify-center border-0 bg-transparent p-0 px-[3px]"
              >
                <span
                  className="block transition-[height,background] duration-[250ms] ease-[ease]"
                  style={{
                    width: 1,
                    height: isActive ? 20 : 14,
                    background: isActive ? palette.activeLineColor : palette.lineColor,
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      {enableLightbox &&
        lightboxIndex !== null &&
        createPortal(
          <div
            ref={dialogRef}
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Photo preview"
            className="fixed inset-0 z-[999999] flex flex-col items-center justify-center"
            style={{ background: palette.lightboxBackground }}
          >
            <button
              ref={closeButtonRef}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(null);
              }}
              aria-label="Close"
              className="absolute top-6 right-8 h-10 w-10 cursor-pointer border-0 bg-transparent text-[28px] leading-none"
              style={{ color: palette.controlColor }}
            >
              ×
            </button>
            {photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length);
                  }}
                  aria-label="Previous"
                  className="absolute top-1/2 left-6 h-11 w-11 -translate-y-1/2 cursor-pointer border-0 bg-transparent text-[32px]"
                  style={{ color: palette.controlColor }}
                >
                  ‹
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % photos.length);
                  }}
                  aria-label="Next"
                  className="absolute top-1/2 right-6 h-11 w-11 -translate-y-1/2 cursor-pointer border-0 bg-transparent text-[32px]"
                  style={{ color: palette.controlColor }}
                >
                  ›
                </button>
              </>
            )}
            <img
              src={photos[lightboxIndex].src}
              alt={photos[lightboxIndex].alt || photos[lightboxIndex].caption || ""}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[82%] object-contain"
              style={{
                maxHeight: "78%",
                borderRadius: 4,
                boxShadow: "var(--foreground) 60%, transparent)",
              }}
              draggable={false}
            />
            {(photos[lightboxIndex].caption || photos[lightboxIndex].date) && (
              <div className="mt-5 flex items-baseline gap-3 text-[13px]" style={{ color: palette.controlColor }} onClick={(e) => e.stopPropagation()}>
                <span>{photos[lightboxIndex].caption}</span>
                <span className="text-[11px] tracking-[0.16em] uppercase tabular-nums opacity-60">
                  {String(lightboxIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
