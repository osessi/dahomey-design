"use client";

/*
 * A field of dots gathered into islands that scatter under the pointer and spring back.
 *
 * The islands come from a seed (change it and the dots travel to a new archipelago), or from
 * an image of yours (`src`: every opaque pixel becomes a dot, a logo for instance). The dots
 * take the theme's text colour, a few of them its primary colour, at a low opacity. Typing in
 * a form beside it makes them shiver, sending it makes them pulse (`impulse`).
 *
 * Under prefers-reduced-motion one still frame is drawn and nothing moves. The loop stops off
 * screen and in a hidden tab. The canvas is decorative (aria-hidden).
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  IMPULSE_DECAY,
  imageTargets,
  islandTargets,
  morph,
  settle,
  shouldAnimate,
  spawn,
  step,
  type Particle,
  type ParticleTarget,
} from "./particle-core";

export type ParticleFieldProps = {
  /** The archipelago: the same seed always draws the same islands. */
  seed?: number;
  /** How many islands, 1 to 9. */
  islands?: number;
  /** Dot density, 0.4 to 2. */
  density?: number;
  /** Half-width in px of a column down the middle kept free of islands (for a centred card). */
  clearCenter?: number;
  /** An image to draw in dots instead of islands (same origin or CORS-enabled). */
  src?: string;
  /** With `src`: read dark pixels instead of light ones (a dark logo on a transparent ground). */
  invert?: boolean;
  /** With `src`: the share of the field's width the image may take. */
  scale?: number;
  /** The dots' colour: the text colour or the primary colour of the theme. */
  tone?: "foreground" | "primary";
  /** Share of dots painted in the primary colour, 0 to 1. */
  accent?: number;
  /** Overall opacity of the field, 0 to 1. Keep it low behind text. */
  opacity?: number;
  /** The dots move away from the pointer. */
  interactive?: boolean;
  /** Freeze the field on its current frame. */
  paused?: boolean;
  /** Typing energy, bumped by a form beside the field (see bumpFromKey and pulseImpulse). */
  impulse?: React.RefObject<number>;
  className?: string;
};

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const mql = window.matchMedia(REDUCED);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** True when the person asks for reduced motion; false on the server. */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** The image's dots, fitted (contain) and centred in the field. */
function sampleImage(img: HTMLImageElement, w: number, h: number, scale: number, invert: boolean, accent: number): ParticleTarget[] {
  if (!img.naturalWidth || !img.naturalHeight) return [];
  const ratio = img.naturalWidth / img.naturalHeight;
  let bw = w * scale;
  let bh = bw / ratio;
  if (bh > h * scale) {
    bh = h * scale;
    bw = bh * ratio;
  }
  const stepPx = 3;
  const sw = Math.max(1, Math.floor(bw / stepPx));
  const sh = Math.max(1, Math.floor(bh / stepPx));
  const off = document.createElement("canvas");
  off.width = sw;
  off.height = sh;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, sw, sh);
  const data = ctx.getImageData(0, 0, sw, sh).data;
  return imageTargets(data, sw, sh, { x: (w - bw) / 2, y: (h - bh) / 2, w: bw, h: bh }, { invert, accent });
}

export function ParticleField({
  seed = 7,
  islands = 6,
  density = 1,
  clearCenter = 0,
  src,
  invert = false,
  scale = 0.7,
  tone = "foreground",
  accent = 0.14,
  opacity = 1,
  interactive = true,
  paused = false,
  impulse,
  className,
}: ParticleFieldProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const accentRef = React.useRef<HTMLSpanElement>(null);
  const ownImpulse = React.useRef(0);
  const reduced = usePrefersReducedMotion();

  // What the loop reads lives in refs, refreshed after each render: a prop change never tears
  // the field down, and the dots can travel from one figure to the next.
  const settings = React.useRef({ reduced, paused, interactive, opacity, energy: impulse ?? ownImpulse });
  const figure = React.useRef({ seed, islands, density, clearCenter, src, invert, scale, accent });
  /** Set by the setup effect: starts or stops the loop, rebuilds the figure, re-reads colours. */
  const api = React.useRef<{ run: () => void; rebuild: (travel: boolean) => void; recolor: () => void } | null>(null);

  React.useLayoutEffect(() => {
    settings.current = { reduced, paused, interactive, opacity, energy: impulse ?? ownImpulse };
    figure.current = { seed, islands, density, clearCenter, src, invert, scale, accent };
  });

  // Size, visibility, pointer, theme and the loop itself: set up once.
  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const s = {
      particles: [] as Particle[],
      w: 0,
      h: 0,
      dpr: 1,
      time: 0,
      raf: 0,
      inView: true,
      hidden: document.visibilityState === "hidden",
      pointer: { x: 0, y: 0, active: false },
      colors: { main: "#888", accent: "#888" },
      figureKey: "",
    };

    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      const base = settings.current.opacity;
      // Two passes, one fill colour each: far fewer state changes than per-dot colours.
      for (const pass of [false, true]) {
        ctx.fillStyle = pass ? s.colors.accent : s.colors.main;
        for (const p of s.particles) {
          if (p.accent !== pass) continue;
          ctx.globalAlpha = Math.min(1, p.alpha * p.appear * base * (0.9 + Math.sin(s.time * 1.4 + p.phase) * 0.1));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const recolor = () => {
      s.colors = {
        main: getComputedStyle(wrap).color || "#888",
        accent: (accentRef.current && getComputedStyle(accentRef.current).color) || "#888",
      };
    };

    const tick = () => {
      s.raf = 0;
      const set = settings.current;
      if (!shouldAnimate({ reduced: set.reduced, hidden: s.hidden, inView: s.inView, paused: set.paused })) return;
      s.time += 0.016;
      const energy = set.energy;
      const e = energy.current ?? 0;
      if (e > 1e-4) energy.current = e * IMPULSE_DECAY;
      step(s.particles, {
        time: s.time,
        pointer: s.pointer,
        force: set.interactive ? 90 : 0,
        radius: 110,
        spring: 0.035,
        damping: 0.86,
        impulse: e,
        center: { x: s.w / 2, y: s.h / 2 },
      });
      draw();
      s.raf = requestAnimationFrame(tick);
    };

    /** Starts the loop if it may run, or draws the still frame. */
    const run = () => {
      const set = settings.current;
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      if (set.reduced) {
        s.particles = settle(s.particles);
        draw();
        return;
      }
      if (shouldAnimate({ reduced: false, hidden: s.hidden, inView: s.inView, paused: set.paused })) s.raf = requestAnimationFrame(tick);
      else draw();
    };

    /** Builds the figure for the current size and props, gathering in or travelling from the last one. */
    const rebuild = async (travel: boolean) => {
      const f = figure.current;
      const key = JSON.stringify([f.seed, f.islands, f.density, f.clearCenter, f.src, f.invert, f.scale, f.accent, s.w, s.h]);
      s.figureKey = key;
      const islandsOf = () => islandTargets(s.w, s.h, { seed: f.seed, islands: f.islands, density: f.density, accent: f.accent, clearCenter: f.clearCenter });
      let targets: ParticleTarget[];
      if (f.src) {
        try {
          const img = await loadImage(f.src);
          if (s.figureKey !== key) return;
          targets = sampleImage(img, s.w, s.h, f.scale, f.invert, f.accent);
        } catch {
          // An image that does not load leaves the islands in its place.
          targets = islandsOf();
        }
      } else targets = islandsOf();
      if (s.figureKey !== key) return;
      s.particles = travel && s.particles.length ? morph(s.particles, targets) : spawn(targets, Math.random, settings.current.reduced ? 0 : 24);
      run();
    };

    api.current = { run, rebuild: (travel) => void rebuild(travel), recolor: () => { recolor(); if (!s.raf) draw(); } };
    recolor();

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const measure = (first: boolean) => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!first && w === s.w && h === s.h && dpr === s.dpr) return;
      s.w = w;
      s.h = h;
      s.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      void rebuild(false);
    };
    measure(true);
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      // Dragging a window resizes continuously: rebuild once it settles.
      resizeTimer = setTimeout(() => measure(false), 120);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      s.inView = entry?.isIntersecting ?? true;
      run();
    });
    io.observe(wrap);

    const onVisibility = () => {
      s.hidden = document.visibilityState === "hidden";
      run();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      s.pointer.x = e.clientX - rect.left;
      s.pointer.y = e.clientY - rect.top;
      s.pointer.active = s.pointer.x >= 0 && s.pointer.y >= 0 && s.pointer.x <= rect.width && s.pointer.y <= rect.height;
    };
    const onLeave = () => {
      s.pointer.active = false;
    };
    // On the window: text and forms laid over the field must not block the dots' reaction.
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    // A theme or palette switch changes the colours without a rebuild.
    const mo = new MutationObserver(() => api.current?.recolor());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-preset"] });

    return () => {
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.figureKey = "";
      api.current = null;
    };
  }, []);

  // A new figure: the dots travel to it.
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    api.current?.rebuild(true);
  }, [seed, islands, density, clearCenter, src, invert, scale, accent]);

  // Reduced motion, pause, tone and opacity.
  React.useEffect(() => {
    api.current?.recolor();
    api.current?.run();
  }, [reduced, paused, tone, opacity]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      data-slot="particle-field"
      data-motion={reduced ? "reduced" : "full"}
      data-seed={src ? undefined : seed}
      className={cn("pointer-events-none relative size-full overflow-hidden", tone === "primary" ? "text-primary" : "text-foreground", className)}
    >
      <canvas ref={canvasRef} className="block size-full" />
      <span ref={accentRef} className="hidden text-primary" />
    </div>
  );
}
