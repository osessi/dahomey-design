"use client";

/**
 * Color Reveal Grid, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
/* eslint-disable @next/next/no-img-element -- Registry components work in any React app. */

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ColorRevealItem {
  src: string;
  alt?: string;
  title: string;
  /** Small mono line under the title, e.g. a place or year. */
  meta?: string;
  href?: string;
}

export type ColorRevealTheme = "dark" | "light";

export interface ColorRevealGridProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  items?: ColorRevealItem[];
  /** Most columns on wide containers; narrower containers drop to fit tiles of at least minTileWidth. */
  columns?: number;
  minTileWidth?: number;
  gap?: number;
  radius?: number;
  /** Tile width / height. */
  aspectRatio?: number;
  /** Let a little colour seep into the tiles next to the hovered one. */
  bleed?: boolean;
  /** Reveal time in ms. */
  duration?: number;
  theme?: ColorRevealTheme;
}

const ITEMS: ColorRevealItem[] = [
  { src: "/demo-media/photos/ganvie-maison.webp", title: "Surface", meta: "Red Sea · 2026" },
  { src: "/demo-media/photos/kente-tafi.webp", title: "Cedar heat", meta: "Helsinki · 2025" },
  { src: "/demo-media/photos/kente-variete.webp", title: "Soft matter", meta: "Studio · 2026" },
  { src: "/demo-media/photos/ganvie-maison.webp", title: "After rain", meta: "Osaka · 2025" },
  { src: "/demo-media/photos/ouidah-tata.webp", title: "Golden hour", meta: "Istanbul · 2026" },
  { src: "/demo-media/photos/kente-bandes.webp", title: "Rust", meta: "Chicago · 2024" },
  { src: "/demo-media/photos/cotonou-fleurs.webp", title: "Shallows", meta: "Paros · 2025" },
  { src: "/demo-media/photos/kente-metier.webp", title: "Morning", meta: "Lisbon · 2026" },
  { src: "/demo-media/photos/kente-variete.webp", title: "Glasshouse", meta: "Kew · 2025" },
  { src: "/demo-media/photos/kente-variete.webp", title: "Lift-off", meta: "Cappadocia · 2026" },
  { src: "/demo-media/photos/kente-motifs.webp", title: "Late table", meta: "Marseille · 2025" },
  { src: "/demo-media/photos/cotonou-fleurs.webp", title: "Valley lights", meta: "Medellín · 2024" },
];

type Tile = HTMLElement & { dataset: { index: string } };

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function ColorRevealGrid({
  items = ITEMS,
  columns = 4,
  minTileWidth = 150,
  gap = 10,
  radius = 14,
  aspectRatio = 4 / 5,
  bleed = true,
  duration = 700,
  theme: themeProp,
  className,
  style,
  ...props
}: ColorRevealGridProps) {
  const theme = useMode(themeProp);
  const reduce = useReducedMotion();
  const gridRef = React.useRef<HTMLDivElement>(null);
  const [cols, setCols] = React.useState(columns);
  const active = React.useRef<number | null>(null);
  const light = theme === "light";

  React.useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const observer = new ResizeObserver(() => {
      const w = grid.clientWidth;
      setCols(Math.max(1, Math.min(columns, Math.floor((w + gap) / (minTileWidth + gap)))));
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, [columns, gap, minTileWidth]);

  const tiles = () => Array.from(gridRef.current?.querySelectorAll<Tile>("[data-index]") ?? []);
  const colorLayer = (tile: Tile) => tile.querySelector<HTMLElement>("[data-color]")!;
  const bleedLayer = (tile: Tile) => tile.querySelector<HTMLElement>("[data-bleed]")!;

  // The seep into a neighbour is a soft radial mask that fades in, not a hard-edged circle.
  const setBleed = (tile: Tile, x: number, y: number, r: number, on: boolean) => {
    const layer = bleedLayer(tile);
    if (on) {
      layer.style.setProperty("--bx", `${x}px`);
      layer.style.setProperty("--by", `${y}px`);
      layer.style.setProperty("--br", `${r}px`);
    }
    layer.style.opacity = on ? "1" : "0";
  };

  // Grow (or shrink) the colour circle. The position jumps first with no transition, then the radius
  // eases, so every reveal starts exactly where the pointer crossed into the tile.
  const setCircle = (tile: Tile, x: number, y: number, r: number, ms: number, jump: boolean) => {
    const layer = colorLayer(tile);
    if (jump) {
      layer.style.transition = "none";
      layer.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      void layer.offsetWidth;
    }
    layer.style.transition = reduce ? "none" : `clip-path ${ms}ms cubic-bezier(.22,1,.36,1)`;
    layer.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
  };

  /** Local point inside a tile, in CSS pixels even under a scaled parent. */
  const local = (tile: Tile, clientX: number, clientY: number) => {
    const r = tile.getBoundingClientRect();
    const scale = r.width / tile.offsetWidth || 1;
    return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale, w: tile.offsetWidth, h: tile.offsetHeight };
  };

  const reveal = (tile: Tile, clientX: number, clientY: number) => {
    const index = Number(tile.dataset.index);
    if (active.current === index) return;
    active.current = index;
    const p = local(tile, clientX, clientY);
    // Big enough to reach the farthest corner from the entry point.
    const reach = Math.hypot(Math.max(p.x, p.w - p.x), Math.max(p.y, p.h - p.y)) + 2;
    setCircle(tile, p.x, p.y, reach, duration, tile.dataset.on !== "true");
    setBleed(tile, 0, 0, 0, false);
    tile.dataset.on = "true";

    for (const other of tiles()) {
      if (other === tile) continue;
      const near = bleed && isNeighbour(tile, other);
      if (near) {
        // A small pool of colour on the edge that faces the hovered tile, aimed at its centre.
        const tr = tile.getBoundingClientRect();
        const q = local(other, tr.left + tr.width / 2, tr.top + tr.height / 2);
        const x = Math.max(0, Math.min(q.w, q.x));
        const y = Math.max(0, Math.min(q.h, q.y));
        if (other.dataset.on === "true") {
          // A tile that was fully revealed drains away while the soft pool fades in.
          const m = /at ([\d.]+)px ([\d.]+)px/.exec(colorLayer(other).style.clipPath);
          setCircle(other, Number(m?.[1] ?? 0), Number(m?.[2] ?? 0), 0, duration * 0.7, false);
        }
        setBleed(other, x, y, Math.min(q.w, q.h) * 0.62, true);
        other.dataset.on = "bleed";
      } else if (other.dataset.on) {
        setBleed(other, 0, 0, 0, false);
        const layer = colorLayer(other);
        const m = /at ([\d.]+)px ([\d.]+)px/.exec(layer.style.clipPath);
        setCircle(other, Number(m?.[1] ?? 0), Number(m?.[2] ?? 0), 0, duration * 0.7, false);
        delete other.dataset.on;
      }
    }
  };

  const conceal = (tile: Tile | null, clientX?: number, clientY?: number) => {
    for (const t of tiles()) {
      if (!t.dataset.on) continue;
      setBleed(t, 0, 0, 0, false);
      if (t === tile && clientX !== undefined && clientY !== undefined) {
        // Collapse toward where the pointer left.
        const p = local(t, clientX, clientY);
        setCircle(t, Math.max(0, Math.min(p.w, p.x)), Math.max(0, Math.min(p.h, p.y)), 0, duration * 0.8, false);
      } else {
        const m = /at ([\d.]+)px ([\d.]+)px/.exec(colorLayer(t).style.clipPath);
        setCircle(t, Number(m?.[1] ?? 0), Number(m?.[2] ?? 0), 0, duration * 0.7, false);
      }
      delete t.dataset.on;
    }
    active.current = null;
  };

  return (
    <div
      ref={gridRef}
      role="list"
      className={cn("grid w-full", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, ...style }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") conceal(null);
      }}
      {...props}
    >
      {items.map((item, i) => {
        const Tag = item.href ? "a" : "div";
        return (
          <div key={item.src + i} role="listitem" className="min-w-0">
            <Tag
              {...(item.href ? { href: item.href } : { tabIndex: 0 })}
              data-index={i}
              aria-label={`${item.title}${item.meta ? `, ${item.meta}` : ""}`}
              className="group/tile relative block w-full overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                aspectRatio,
                borderRadius: radius,
                background: light ? "var(--surface-3)" : "var(--surface-2)",
                ["--tw-ring-color" as string]: light ? "var(--foreground)" : "var(--foreground)",
                ["--tw-ring-offset-color" as string]: light ? "var(--surface-2)" : "var(--background)",
              }}
              onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
                if (event.pointerType === "mouse") reveal(event.currentTarget as Tile, event.clientX, event.clientY);
              }}
              onPointerLeave={(event: React.PointerEvent<HTMLElement>) => {
                if (event.pointerType !== "mouse") return;
                const to = event.relatedTarget as Node | null;
                // Moving across the gap to another tile is handled by that tile's enter.
                if (!gridRef.current?.contains(to)) conceal(event.currentTarget as Tile, event.clientX, event.clientY);
              }}
              onPointerDown={(event: React.PointerEvent<HTMLElement>) => {
                if (event.pointerType === "mouse") return;
                const tile = event.currentTarget as Tile;
                if (active.current === i) conceal(tile, event.clientX, event.clientY);
                else reveal(tile, event.clientX, event.clientY);
              }}
              onFocus={(event: React.FocusEvent<HTMLElement>) => {
                if (!event.currentTarget.matches(":focus-visible")) return;
                const r = event.currentTarget.getBoundingClientRect();
                reveal(event.currentTarget as Tile, r.left + r.width / 2, r.top + r.height / 2);
              }}
              onBlur={(event: React.FocusEvent<HTMLElement>) => {
                if (!gridRef.current?.contains(event.relatedTarget)) conceal(null);
              }}
            >
              <img src={item.src} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ filter: "grayscale(1) contrast(1.08) brightness(.92)" }} />
              <div
                data-bleed=""
                aria-hidden="true"
                className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-out motion-reduce:transition-none"
                style={{
                  maskImage: "radial-gradient(circle var(--br, 0px) at var(--bx, 50%) var(--by, 50%), var(--foreground) 0%, color-mix(in srgb, var(--foreground) 55%, transparent) 45%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(circle var(--br, 0px) at var(--bx, 50%) var(--by, 50%), var(--foreground) 0%, color-mix(in srgb, var(--foreground) 55%, transparent) 45%, transparent 100%)",
                }}
              >
                <img src={item.src} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div data-color="" aria-hidden="true" className="absolute inset-0" style={{ clipPath: "circle(0px at 50% 50%)" }}>
                <img src={item.src} alt={item.alt ?? ""} draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-data-[on=true]/tile:scale-[1.04] motion-reduce:transition-none" />
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-foreground/70 to-transparent opacity-0 transition-opacity duration-500 group-data-[on=true]/tile:opacity-100" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3.5 text-background opacity-0 transition-all duration-500 group-data-[on=true]/tile:translate-y-0 group-data-[on=true]/tile:opacity-100 motion-reduce:transition-none">
                <p className="text-[14px] leading-tight font-medium">{item.title}</p>
                {item.meta && <p className="mt-0.5 font-mono text-[10px] text-background/70">{item.meta}</p>}
              </div>
              <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 font-mono text-[10px] text-background/70 mix-blend-difference">
                {String(i + 1).padStart(2, "0")}
              </span>
            </Tag>
          </div>
        );
      })}
    </div>
  );
}

/** Tiles that share an edge (not just a corner) with the hovered one, allowing for the gap between them. */
function isNeighbour(a: HTMLElement, b: HTMLElement) {
  const ra = a.getBoundingClientRect();
  const rb = b.getBoundingClientRect();
  const slack = Math.max(ra.width, ra.height) * 0.2;
  const overlapX = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
  const overlapY = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
  const gapX = Math.max(rb.left - ra.right, ra.left - rb.right);
  const gapY = Math.max(rb.top - ra.bottom, ra.top - rb.bottom);
  return (overlapY > ra.height * 0.3 && gapX >= -1 && gapX < slack) || (overlapX > ra.width * 0.3 && gapY >= -1 && gapY < slack);
}
