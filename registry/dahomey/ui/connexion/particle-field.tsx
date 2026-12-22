"use client";

/*
 * A field of dots that scatter under the pointer and spring back.
 *
 * The dots draw a scene (`src`: an image read by brightness, such as the scene-* modules, a
 * logo or a picture of yours) or islands drawn from a seed. Change the image or the seed and
 * the dots travel to the new figure. They take the theme's text colour (dark on light, light
 * on dark), with no glow or blur. Typing in a form beside it makes them shiver, sending it
 * makes them pulse (`impulse`).
 *
 * Under prefers-reduced-motion one still frame is drawn and nothing moves. The loop stops off
 * screen and in a hidden tab. The canvas is decorative (aria-hidden).
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  IMPULSE_DECAY,
  asScene,
  figureKey,
  fitBox,
  imageTargets,
  islandTargets,
  morph,
  settle,
  shouldAnimate,
  spawn,
  step,
  type ImageAlign,
  type ImageFit,
  type Particle,
  type ParticleScene,
  type ParticleTarget,
  type SceneTextBox,
  holeFade,
  sampling,
  sceneWord,
  type Box,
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
  /** What to draw in dots instead of islands: a scene (the scene-* modules), or an image address (data URI, same origin or CORS). */
  src?: string | ParticleScene;
  /** A word drawn in dots in the scene's text box (upper case, letter-spaced); replaces the scene's own word. */
  text?: string;
  /** With `src`: read dark pixels instead of light ones (a dark logo on a light ground). */
  invert?: boolean;
  /** With `src`: keep the whole image (a logo) or fill the field and crop (a scene). */
  fit?: ImageFit;
  /** With `src`: centre the image, or rest it on the bottom edge (a horizon). */
  align?: ImageAlign;
  /** With `src`: the image's size, as a share of the field. */
  scale?: number;
  /** With `src`: brightness under which a pixel gives no dot, 0 to 255. */
  threshold?: number;
  /** With `src`: how far in from the edges the dots fade out, 0 to 1 (the bottom stays sharp with align="bottom"). */
  fade?: number;
  /** Dot size multiplier. */
  dot?: number;
  /** The dots' colour: the text colour or the primary colour of the theme. */
  tone?: "foreground" | "primary";
  /** Share of dots painted in the primary colour, 0 to 1 (0.14 for islands, 0 for an image). */
  accent?: number;
  /** Overall opacity of the field, 0 to 1. Keep it low behind text. */
  opacity?: number;
  /** The dots move away from the pointer. */
  interactive?: boolean;
  /** Freeze the field on its current frame. */
  paused?: boolean;
  /** An element laid over the field (a card, a form): no dots under it, a soft edge around it. */
  exclude?: React.RefObject<HTMLElement | null>;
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

type ImageSettings = { word: string; textBox?: SceneTextBox; fit: ImageFit; align: ImageAlign; scale: number; invert: boolean; threshold: number; fade: number; dot: number; density: number; accent: number };

/** The image's dots, placed in the field (contain or cover, centred or resting on the bottom). */
function sampleImage(img: HTMLImageElement, w: number, h: number, o: ImageSettings, hole?: Box & { soft: number }): ParticleTarget[] {
  if (!img.naturalWidth || !img.naturalHeight) return [];
  const box = fitBox(img.naturalWidth, img.naturalHeight, w, h, o);
  const { spacing, radius, budget } = sampling(w, h);
  const density = Math.min(2, Math.max(0.4, o.density));
  const read = (step: number) => {
    const sw = Math.max(1, Math.floor(box.w / step));
    const sh = Math.max(1, Math.floor(box.h / step));
    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, sw, sh);
    if (o.word && o.textBox) drawWord(ctx, o.word, o.textBox, sw, sh, o.invert);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    return imageTargets(data, sw, sh, box, {
      invert: o.invert,
      accent: o.accent,
      threshold: o.threshold,
      dot: o.dot,
      radius,
      field: { w, h },
      fade: o.fade,
      keepBottom: o.align === "bottom",
      hole,
      max: Infinity,
    });
  };
  // Over budget: sample farther apart (never thin at random, which erases detail).
  let step = spacing / density;
  let targets = read(step);
  for (let tries = 0; tries < 3 && targets.length > budget; tries++) {
    step *= Math.sqrt(targets.length / budget) * 1.02;
    targets = read(step);
  }
  return targets;
}

/** A bold geometric sans: the first one the system has. */
const WORD_FONT = "Futura, 'Century Gothic', 'Avenir Next', Montserrat, 'Helvetica Neue', Arial, sans-serif";

/** Draws a word into the sample, letter-spaced, centred on the text box, shrunk to fit its width. */
function drawWord(ctx: CanvasRenderingContext2D, word: string, box: SceneTextBox, sw: number, sh: number, invert: boolean) {
  const chars = Array.from(word);
  // Font size from the cap height (caps are about 0.7 of the em).
  let size = (box.size * sh) / 0.7;
  const measure = () => {
    ctx.font = `700 ${size}px ${WORD_FONT}`;
    const gap = size * 0.28;
    const widths = chars.map((c) => ctx.measureText(c).width);
    return { gap, widths, total: widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1) };
  };
  let m = measure();
  if (m.total > box.width * sw) {
    size *= (box.width * sw) / m.total;
    m = measure();
  }
  ctx.save();
  ctx.fillStyle = invert ? "#000" : "#fff";
  ctx.textBaseline = "middle";
  let x = box.x * sw - m.total / 2;
  chars.forEach((c, i) => {
    ctx.fillText(c, x, box.y * sh);
    x += m.widths[i] + m.gap;
  });
  ctx.restore();
}

/** Dark dots on a light ground (fine dots wash out there on 1x screens): smallest radius and opacity. */
const INK_RADIUS = 0.55;
const INK_ALPHA = 0.35;

/** Whether a CSS colour is dark, read back from a 1 × 1 canvas (it may be oklch, lab, a name…). */
function isDark(color: string): boolean {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

/** Alpha levels the dots are grouped into when painting: one fill per level instead of one per dot. */
const LEVELS = 24;

export function ParticleField({
  seed = 7,
  islands = 6,
  density = 1,
  clearCenter = 0,
  src: source,
  text,
  invert = false,
  fit = "contain",
  align = "center",
  scale,
  threshold = 30,
  fade = 0,
  dot = 1,
  tone = "foreground",
  accent,
  opacity = 1,
  interactive = true,
  paused = false,
  impulse,
  exclude,
  className,
}: ParticleFieldProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const accentRef = React.useRef<HTMLSpanElement>(null);
  const ownImpulse = React.useRef(0);
  const excludeRef = React.useRef(exclude);
  const reduced = usePrefersReducedMotion();
  const scene = asScene(source);
  const src = scene?.src;
  const word = scene?.textBox ? sceneWord(text ?? scene.text) : "";
  const textBox = scene?.textBox;
  const figureName = React.useMemo(() => figureKey(src), [src]);

  // What the loop reads lives in refs, refreshed after each render: a prop change never tears
  // the field down, and the dots can travel from one figure to the next.
  const settings = React.useRef({ reduced, paused, interactive, opacity, energy: impulse ?? ownImpulse });
  const figure = React.useRef({ seed, islands, density, clearCenter, src, word, textBox, invert, fit, align, scale, threshold, fade, dot, accent });
  /** Set by the setup effect: starts or stops the loop, rebuilds the figure, re-reads colours. */
  const api = React.useRef<{ run: () => void; rebuild: (travel: boolean) => void; recolor: () => void } | null>(null);

  React.useLayoutEffect(() => {
    settings.current = { reduced, paused, interactive, opacity, energy: impulse ?? ownImpulse };
    excludeRef.current = exclude;
    figure.current = { seed, islands, density, clearCenter, src, word, textBox, invert, fit, align, scale, threshold, fade, dot, accent };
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
      /** Dark dots on a light ground: they need a floor of size and opacity to stay visible. */
      ink: false,
      figureKey: "",
      hole: undefined as (Box & { soft: number }) | undefined,
    };

    /** Where the excluded element sits in the field, if it does. */
    const measureHole = (): (Box & { soft: number }) | undefined => {
      const el = excludeRef.current?.current;
      if (!el) return undefined;
      const r = el.getBoundingClientRect();
      const o = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return undefined;
      return { x: Math.round(r.left - o.left), y: Math.round(r.top - o.top), w: Math.round(r.width), h: Math.round(r.height), soft: 32 };
    };

    // Reused between frames: for each colour pass, the dots of each alpha level.
    const buckets: Particle[][] = Array.from({ length: LEVELS + 1 }, () => []);
    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      const base = settings.current.opacity;
      const e = settings.current.energy.current ?? 0;
      // Typing quickens and deepens the twinkle a little.
      const speed = 1.4 + e * 2.2;
      const depth = 0.12 + e * 0.3;
      for (const pass of [false, true]) {
        for (const b of buckets) b.length = 0;
        let any = false;
        for (const p of s.particles) {
          if (p.accent !== pass) continue;
          let a = p.alpha * p.appear * base * (1 - depth + Math.sin(s.time * speed + p.phase) * depth);
          if (s.ink) a = Math.max(a, INK_ALPHA * p.appear * base);
          if (a <= 0.004) continue;
          buckets[Math.min(LEVELS, Math.round(a * LEVELS))].push(p);
          any = true;
        }
        if (!any) continue;
        ctx.fillStyle = pass ? s.colors.accent : s.colors.main;
        for (let level = 1; level <= LEVELS; level++) {
          const list = buckets[level];
          if (!list.length) continue;
          ctx.globalAlpha = level / LEVELS;
          ctx.beginPath();
          for (const p of list) {
            const r = s.ink ? Math.max(p.size, INK_RADIUS) : p.size;
            ctx.moveTo(p.x + r, p.y);
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          }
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
      s.ink = isDark(s.colors.main);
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
      const key = JSON.stringify([f.seed, f.islands, f.density, f.clearCenter, figureKey(f.src), f.word, JSON.stringify(f.textBox ?? null), f.invert, f.fit, f.align, f.scale, f.threshold, f.fade, f.dot, f.accent, s.w, s.h, s.hole]);
      s.figureKey = key;
      const hole = s.hole;
      const islandsOf = () => {
        const all = islandTargets(s.w, s.h, { seed: f.seed, islands: f.islands, density: f.density, accent: f.accent ?? 0.14, clearCenter: f.clearCenter });
        if (!hole) return all;
        return all.flatMap((t) => {
          const k = holeFade(hole, t.x, t.y);
          return k < 0.05 ? [] : [{ ...t, alpha: t.alpha * k }];
        });
      };
      let targets: ParticleTarget[];
      if (f.src) {
        try {
          const img = await loadImage(f.src);
          if (s.figureKey !== key) return;
          targets = sampleImage(img, s.w, s.h, {
            word: f.word,
            textBox: f.textBox,
            fit: f.fit,
            align: f.align,
            scale: f.scale ?? (f.fit === "cover" ? 1 : 0.7),
            invert: f.invert,
            threshold: f.threshold,
            fade: f.fade,
            dot: f.dot,
            density: f.density,
            accent: f.accent ?? 0,
          }, hole);
        } catch {
          // An image that does not load leaves the islands in its place.
          targets = islandsOf();
        }
      } else targets = islandsOf();
      if (s.figureKey !== key) return;
      s.particles = travel && s.particles.length ? morph(s.particles, targets) : spawn(targets, Math.random, settings.current.reduced || settings.current.paused ? 0 : 24);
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
      const hole = measureHole();
      const sameHole = JSON.stringify(hole) === JSON.stringify(s.hole);
      s.hole = hole;
      if (!first && w === s.w && h === s.h && dpr === s.dpr) {
        if (!sameHole) void rebuild(true);
        return;
      }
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
    const excluded = excludeRef.current?.current;
    if (excluded) ro.observe(excluded);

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
  }, [seed, islands, density, clearCenter, src, word, textBox, invert, fit, align, scale, threshold, fade, dot, accent]);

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
      data-figure={figureName}
      data-word={word || undefined}
      className={cn("pointer-events-none relative size-full overflow-hidden", tone === "primary" ? "text-primary" : "text-foreground", className)}
    >
      <canvas ref={canvasRef} className="block size-full" />
      <span ref={accentRef} className="hidden text-primary" />
    </div>
  );
}
