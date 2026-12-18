"use client";

/**
 * Pixelate Hover Card, from ReactFrame (https://reactframe.com).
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

/**
 * swap: the photo breaks into pixels and resolves into hoverImage.
 * sharpen: the photo rests pixelated and comes into focus on hover.
 * pixelate: the photo rests sharp and breaks into pixels on hover.
 */
export type PixelateMode = "swap" | "sharpen" | "pixelate";
export type PixelateTheme = "dark" | "light";

export interface PixelateHoverCardProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title" | "children"> {
  image?: string;
  hoverImage?: string;
  imageAlt?: string;
  mode?: PixelateMode;
  title?: string;
  subtitle?: string;
  /** Small mono label top-left, e.g. "Series 01". */
  label?: string;
  href?: string;
  /** Largest pixel size in CSS px. */
  maxBlock?: number;
  /** Full transition time in ms. */
  duration?: number;
  /** Show the live pixel-size readout. */
  showReadout?: boolean;
  /** Width / height of the card. */
  aspectRatio?: number;
  radius?: number;
  theme?: PixelateTheme;
}

const STEPS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64];

/** Progress 0..1 → a pixel size snapped to a chunky step, so it reads as discrete mosaic levels. */
function blockAt(amount: number, maxBlock: number) {
  if (amount <= 0) return 1;
  const raw = 1 + Math.pow(amount, 1.6) * (maxBlock - 1);
  let best = 1;
  for (const step of STEPS) if (step <= raw && step <= maxBlock) best = step;
  return best;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
}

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

export function PixelateHoverCard({
  image = "/demo-media/photos/ouidah-fresque.webp",
  hoverImage = "/demo-media/photos/kente-variete.webp",
  imageAlt = "",
  mode = "swap",
  title = "Quiet rooms",
  subtitle = "Interiors · 12 frames",
  label = "Series 01",
  href,
  maxBlock = 32,
  duration = 640,
  showReadout = true,
  aspectRatio = 4 / 5,
  radius = 18,
  theme: themeProp,
  className,
  style,
  ...props
}: PixelateHoverCardProps) {
  const theme = useMode(themeProp);
  const reduce = useReducedMotion();
  const swap = mode === "swap" && Boolean(hoverImage);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const readoutRef = React.useRef<HTMLSpanElement>(null);
  const frameRef = React.useRef<HTMLSpanElement>(null);
  const images = React.useRef<(HTMLImageElement | null)[]>([null, null]);
  const progress = React.useRef(0);
  const target = React.useRef(0);
  const raf = React.useRef(0);
  const last = React.useRef(0);
  const drawRef = React.useRef<() => void>(() => {});
  const [ready, setReady] = React.useState(false);
  const [active, setActive] = React.useState(false);

  // What the canvas should show for the current progress: which photo, and how big its pixels are.
  const state = React.useCallback(
    (p: number) => {
      if (swap) return p < 0.5 ? { index: 0, block: blockAt(p * 2, maxBlock) } : { index: 1, block: blockAt((1 - p) * 2, maxBlock) };
      if (mode === "sharpen") return { index: 0, block: blockAt(1 - p, maxBlock) };
      return { index: 0, block: blockAt(p, maxBlock) };
    },
    [swap, mode, maxBlock],
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const small = document.createElement("canvas");
    const sctx = small.getContext("2d");
    let drawn = "";

    const draw = () => {
      const { index, block } = state(progress.current);
      const img = images.current[index] ?? images.current[0];
      if (readoutRef.current) readoutRef.current.textContent = block.toString().padStart(2, "0");
      if (frameRef.current) frameRef.current.textContent = `0${index + 1}`;
      if (!img || !img.complete || !img.naturalWidth) return;
      const w = canvas.width;
      const h = canvas.height;
      const key = `${index}:${block}:${w}x${h}`;
      if (key === drawn) return;
      drawn = key;
      const dpr = w / Math.max(1, box.clientWidth);
      if (block <= 1 || !sctx) {
        ctx.imageSmoothingEnabled = true;
        drawCover(ctx, img, w, h);
        return;
      }
      // Draw the photo tiny, then blow it up with smoothing off: every source pixel becomes one square block.
      const px = block * dpr;
      small.width = Math.max(1, Math.ceil(w / px));
      small.height = Math.max(1, Math.ceil(h / px));
      sctx.imageSmoothingEnabled = true;
      drawCover(sctx, img, small.width, small.height);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, small.width * px, small.height * px);
    };
    drawRef.current = draw;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(box.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(box.clientHeight * dpr));
      drawn = "";
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(box);

    let alive = true;
    const sources = swap ? [image, hoverImage] : [image];
    images.current = [null, null];
    let loaded = 0;
    sources.forEach((src, i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!alive) return;
        images.current[i] = img;
        loaded += 1;
        drawn = "";
        draw();
        if (loaded === sources.length) setReady(true);
      };
      img.src = src!;
    });
    resize();
    return () => {
      alive = false;
      observer.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [image, hoverImage, swap, state]);

  const animate = React.useCallback(() => {
    cancelAnimationFrame(raf.current);
    last.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last.current);
      last.current = now;
      const step = dt / Math.max(1, duration);
      const p = progress.current;
      progress.current = target.current > p ? Math.min(target.current, p + step) : Math.max(target.current, p - step);
      drawRef.current();
      if (progress.current !== target.current) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [duration]);

  const setHover = (on: boolean) => {
    setActive(on);
    target.current = on ? 1 : 0;
    if (reduce) {
      progress.current = target.current;
      drawRef.current();
    } else animate();
  };

  // The resting state for "sharpen" is pixelated, so the first paint has to start there too.
  const restingPixelated = mode === "sharpen";
  const Root = href ? "a" : "div";

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio, ...style }} {...props}>
      <Root
        {...(href ? { href } : { tabIndex: 0, role: "group", "aria-label": title })}
        className="group/px absolute inset-0 block cursor-pointer overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{
          borderRadius: radius,
          background: theme === "light" ? "#e9e9e6" : "#151515",
          ["--tw-ring-color" as string]: theme === "light" ? "#141414" : "#f4f4f2",
          ["--tw-ring-offset-color" as string]: theme === "light" ? "#f1f1ef" : "#0a0a0a",
        }}
        onPointerEnter={(event: React.PointerEvent) => event.pointerType === "mouse" && setHover(true)}
        onPointerLeave={(event: React.PointerEvent) => event.pointerType === "mouse" && setHover(false)}
        onPointerDown={(event: React.PointerEvent) => {
          if (event.pointerType !== "mouse") setHover(target.current < 0.5);
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => event.currentTarget.matches(":focus-visible") && setHover(true)}
        onBlur={() => setHover(false)}
      >
        <div ref={boxRef} className="absolute inset-0">
          {/* Plain images under the canvas: what shows before it is ready, and the reduced-motion crossfade. */}
          <img src={image} alt={imageAlt} draggable={false} className="absolute inset-0 h-full w-full object-cover" style={restingPixelated && !reduce ? { filter: "blur(12px)", transform: "scale(1.08)" } : undefined} />
          {swap && reduce && <img src={hoverImage} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500" style={{ opacity: active ? 1 : 0 }} />}
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full transition-opacity duration-300" style={{ opacity: ready && !reduce ? 1 : 0 }} />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-[10px] text-white">
          {label && <span className="rounded-full bg-black/35 px-2.5 py-1 ">{label}</span>}
          {showReadout && (
            <span aria-hidden="true" className="flex items-center gap-2 rounded-full bg-black/35 px-2.5 py-1 tabular-nums ">
              <span className="grid grid-cols-2 gap-px">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("size-[3px] bg-white", i % 3 === 0 ? "opacity-100" : "opacity-40")} />
                ))}
              </span>
              PX <span ref={readoutRef}>{restingPixelated ? blockAt(1, maxBlock).toString().padStart(2, "0") : "01"}</span>
              {swap && (
                <>
                  <span className="text-white/40">/</span>
                  <span ref={frameRef}>01</span>
                </>
              )}
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white">
          <h3 className="text-[20px] leading-tight font-medium tracking-[-0.01em]">{title}</h3>
          {subtitle && <p className="mt-1 text-[12.5px] text-white/70">{subtitle}</p>}
        </div>
      </Root>
    </div>
  );
}
