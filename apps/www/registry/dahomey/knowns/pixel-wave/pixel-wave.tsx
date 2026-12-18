"use client";

/**
 * Pixel Wave, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry name="pixel-wave" type="ui" title="Pixel Wave" description="Changes one view into the next through a wave of coloured dots that starts where the person pressed. Wrap any card, give it a view key, and the old state breaks up into dots as the new one forms behind them. Reduced motion crossfades." */
/**
 * PixelWave: wrap a card and give it a `view` key. When the key changes (Pay to Paid, Run to Passed), the old view
 * stays on screen under the new one for one moment: a ring of dithered dots grows out of the spot that was pressed
 * (the last pointer press inside, or the focused control on Enter or Space, else the centre), the old view breaks up
 * ahead of the ring and the new one forms behind it.
 *
 * Motion (kn-motion): a rare state change, told in three beats on the tokens: the press turns to dots (MOTION.fast,
 * ease out), the wave crosses the card (MOTION.travel, ease in-out), the last dots settle (MOTION.base, ease out),
 * 720ms in all, inside the celebrate budget. Nothing plays on first render or when the key stays the same. The new
 * view is live at once: it takes focus if focus was inside the old one, and the old copy is inert and hidden from
 * assistive tech. Reduced motion: a plain crossfade (MOTION.fast), no dots.
 *
 * The leaving view stays the same React instance (its state, a spinner, typed fields, all kept) until the wave is
 * over. The box keeps the taller of the two heights for the moment, then takes the new view's height.
 */
import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { EASE, MOTION, prefersReducedMotion } from "../lib/motion";
import {
  RAMP_STEPS,
  WAVE_TONES,
  cellThreshold,
  circleClip,
  dotSize,
  mixRamp,
  rampPosition,
  ringDensity,
  waveBand,
  waveFrame,
  waveOrigin,
  waveReach,
  type Rgb,
  type WaveTone,
} from "./pixel-wave-utils";

export type { WaveTone } from "./pixel-wave-utils";

export interface PixelWaveProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The key of the view on show. A new key plays the wave from the old view to `children`. */
  view: string;
  /** The current view. */
  children?: ReactNode;
  /** Colours of the dots: a tone, or three CSS colours or variables from light to deep. Default "accent". */
  tone?: WaveTone | readonly [string, string, string];
  /** Where the wave starts: the last press inside (default), the centre, or a point in the box's px. */
  origin?: "press" | "center" | { x: number; y: number };
  /** Dot pitch in px, 4 to 12. Default 6. */
  cell?: number;
  /** Swap views at once, with no wave and no crossfade. */
  disabled?: boolean;
  /** Called when the old view is gone. */
  onSettled?: (view: string) => void;
}

interface Leaving {
  view: string;
  node: ReactNode;
  n: number;
}

/** Turns CSS colours (tokens, color-mix, any format) into sRGB bytes, read back through a 1px canvas. */
function resolveColors(host: HTMLElement, colors: readonly string[]): Rgb[] {
  const probe = document.createElement("span");
  probe.style.display = "none";
  host.appendChild(probe);
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const out = colors.map((css): Rgb => {
    probe.style.color = "";
    probe.style.color = css.startsWith("--") ? `var(${css})` : css;
    const computed = getComputedStyle(probe).color;
    if (!ctx) return [128, 128, 128];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#808080";
    ctx.fillStyle = computed;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] ?? 128, d[1] ?? 128, d[2] ?? 128];
  });
  probe.remove();
  return out;
}

export function PixelWave({ view, children, tone = "accent", origin = "press", cell = 6, disabled, onSettled, className, onPointerDownCapture, onKeyDownCapture, onFocus, onBlur, ...rest }: PixelWaveProps) {
  const [shown, setShown] = useState(view);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  // The children of the last commit: the view that leaves when the key changes.
  const last = useRef<ReactNode>(children);
  if (view !== shown) {
    setShown(view);
    // Back to the view that is still leaving: drop it, there is nothing to cross to.
    if (disabled || leaving?.view === view) setLeaving(null);
    // The updater reads the children of the last commit (the leaving view); they cannot be state compared in render.
    else setLeaving((l) => ({ view: shown, node: last.current, n: (l?.n ?? 0) + 1 }));
  }
  useLayoutEffect(() => {
    last.current = children;
  });

  const box = useRef<HTMLDivElement>(null);
  const oldEl = useRef<HTMLDivElement>(null);
  const newEl = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  // Whether focus was inside the box: the browser may already have moved it off the old view once it went inert.
  const focusInside = useRef(false);
  const settled = useRef(onSettled);
  useLayoutEffect(() => {
    settled.current = onSettled;
  });

  useLayoutEffect(() => {
    const host = box.current;
    const a = oldEl.current;
    const b = newEl.current;
    if (!leaving || !host || !a || !b) return;
    const leavingView = leaving.view;
    const finish = () => {
      setLeaving((l) => (l && l.n === leaving.n ? null : l));
      settled.current?.(leavingView);
    };

    // Focus that was in the old view moves to the new one before the old copy goes inert.
    if (a.contains(document.activeElement) || (focusInside.current && !b.contains(document.activeElement))) {
      const target = b.querySelector<HTMLElement>("[data-autofocus], [autofocus]") ?? b;
      target.focus({ preventScroll: true });
    }

    const hostRect = host.getBoundingClientRect();
    const w = hostRect.width;
    const h = Math.max(hostRect.height, a.offsetHeight);
    host.style.minHeight = `${a.offsetHeight}px`;
    const cleanStyles = () => {
      host.style.minHeight = "";
      b.style.clipPath = "";
      b.style.opacity = "";
      a.style.clipPath = "";
    };

    if (prefersReducedMotion()) {
      const opts = { duration: MOTION.fast, easing: EASE.out, fill: "both" as const };
      const out = a.animate?.([{ opacity: 1 }, { opacity: 0 }], opts);
      const inn = b.animate?.([{ opacity: 0 }, { opacity: 1 }], opts);
      // A cancelled fade rejects its finished promise; nothing waits on it.
      out?.finished?.catch(() => {});
      inn?.finished?.catch(() => {});
      if (!out) {
        cleanStyles();
        finish();
        return;
      }
      out.onfinish = () => {
        cleanStyles();
        finish();
      };
      return () => {
        out.cancel();
        inn?.cancel();
        cleanStyles();
      };
    }

    const o = origin === "press" ? waveOrigin(press.current, w, h) : origin === "center" ? waveOrigin(null, w, h) : waveOrigin(origin, w, h);
    const reach = waveReach(w, h, o.x, o.y);
    const band = waveBand(w, h);
    const pitch = Math.min(12, Math.max(4, Math.round(cell)));
    const cols = Math.ceil(w / pitch);
    const rows = Math.ceil(h / pitch);
    // The two layers' own offsets inside the box, so the clip circles line up with the canvas.
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const ax = o.x - (ra.left - hostRect.left);
    const ay = o.y - (ra.top - hostRect.top);
    const bx = o.x - (rb.left - hostRect.left);
    const by = o.y - (rb.top - hostRect.top);

    const cv = canvas.current;
    const ctx = cv?.getContext("2d") ?? null;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv && ctx) {
      cv.width = Math.ceil(w * dpr);
      cv.height = Math.ceil(h * dpr);
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const stopsCss = typeof tone === "string" ? WAVE_TONES[tone] : tone;
    const rgb = resolveColors(host, stopsCss);
    const stops: [Rgb, Rgb, Rgb] = [rgb[0] ?? [128, 128, 128], rgb[1] ?? [128, 128, 128], rgb[2] ?? [128, 128, 128]];
    const inks = Array.from({ length: RAMP_STEPS }, (_, i) => {
      const [r, g, bl] = mixRamp(stops, i / (RAMP_STEPS - 1));
      return `rgb(${r} ${g} ${bl})`;
    });
    // Per cell, fixed for the whole wave: distance from the origin, threshold and ramp step.
    const n = cols * rows;
    const dist = new Float32Array(n);
    const thr = new Float32Array(n);
    const ink = new Uint8Array(n);
    const seed = leaving.n * 7;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const dx = c * pitch + pitch / 2 - o.x;
        const dy = r * pitch + pitch / 2 - o.y;
        dist[i] = Math.hypot(dx, dy);
        thr[i] = cellThreshold(c, r, seed);
        ink[i] = Math.min(RAMP_STEPS - 1, Math.floor(rampPosition(dx, dy, c, r, seed) * RAMP_STEPS));
      }
    }
    const paths: Path2D[] = [];

    const draw = (elapsed: number) => {
      const f = waveFrame(elapsed, reach, band);
      b.style.clipPath = circleClip(bx, by, f.reveal, true, 0, 0);
      a.style.clipPath = circleClip(ax, ay, f.cut, false, a.offsetWidth, a.offsetHeight);
      if (!ctx || !cv) return f.done;
      ctx.clearRect(0, 0, w, h);
      if (f.alpha <= 0) return f.done;
      for (let k = 0; k < RAMP_STEPS; k++) paths[k] = new Path2D();
      const near = f.radius + band;
      for (let i = 0; i < n; i++) {
        const d = dist[i] ?? 0;
        if (d > near) continue;
        const v = ringDensity(d, f.radius, band, f.trail);
        if (v <= (thr[i] ?? 1)) continue;
        const c = i % cols;
        const r = (i - c) / cols;
        const s = dotSize(v, pitch);
        const off = (pitch - s) / 2;
        paths[ink[i] ?? 0]?.rect(c * pitch + off, r * pitch + off, s, s);
      }
      ctx.globalAlpha = f.alpha;
      for (let k = 0; k < RAMP_STEPS; k++) {
        const p = paths[k];
        if (!p) continue;
        ctx.fillStyle = inks[k] ?? "#888";
        ctx.fill(p);
      }
      ctx.globalAlpha = 1;
      return f.done;
    };

    let raf = 0;
    let t0 = -1;
    draw(0);
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      if (draw(now - t0)) {
        cleanStyles();
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      cleanStyles();
    };
    // The wave runs once per change (leaving.n); later prop changes do not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving?.n]);

  const layers = [
    leaving && (
      <div key={`v:${leaving.view}`} ref={oldEl} inert aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-0">
        {leaving.node}
      </div>
    ),
    <div key={`v:${shown}`} ref={newEl} tabIndex={-1} data-pixel-wave-view={shown} className="relative z-[1] outline-none">
      {children}
    </div>,
    leaving && <canvas key="dots" ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[2] w-full rounded-[inherit]" />,
  ].filter(Boolean);

  return (
    <div
      ref={box}
      className={cn("relative isolate", className)}
      onPointerDownCapture={(e) => {
        const r = box.current?.getBoundingClientRect();
        if (r) press.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        onPointerDownCapture?.(e);
      }}
      onFocus={(e) => {
        focusInside.current = true;
        onFocus?.(e);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusInside.current = false;
        onBlur?.(e);
      }}
      onKeyDownCapture={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          const r = box.current?.getBoundingClientRect();
          const t = (e.target as HTMLElement).getBoundingClientRect?.();
          if (r && t) press.current = { x: t.left + t.width / 2 - r.left, y: t.top + t.height / 2 - r.top };
        }
        onKeyDownCapture?.(e);
      }}
      {...rest}
    >
      {layers}
    </div>
  );
}
