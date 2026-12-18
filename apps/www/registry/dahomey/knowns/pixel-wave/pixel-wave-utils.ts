/**
 * Pixel Wave, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry part-of="pixel-wave" */
/**
 * The maths behind PixelWave, free of the DOM so it can be tested: the timeline of the three beats, where the seam
 * is at a given moment, how dense the dots are around it, which cells light up, and the clip paths that cut the old
 * view away and let the new one in.
 */
import { EASE, MOTION } from "../lib/motion-utils";

/** The three beats, each on a motion token: the press turns to dots, the wave crosses, the last dots settle. */
export const WAVE_BEATS = { burst: MOTION.fast, sweep: MOTION.travel, settle: MOTION.base } as const;
/** The whole moment: 720ms, inside the 760ms celebrate budget. */
export const WAVE_TOTAL = WAVE_BEATS.burst + WAVE_BEATS.sweep + WAVE_BEATS.settle;

/**
 * A CSS cubic-bezier() string as a function of progress (0 to 1). Used with the EASE tokens, so the canvas wave and
 * the CSS around it share one curve; anything that does not parse is linear.
 */
export function bezierFrom(css: string): (t: number) => number {
  const m = /cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/.exec(css);
  if (!m) return (t) => clamp01(t);
  const [x1, y1, x2, y2] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
  return (t) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    // Bisection on x(s): monotone for the token curves (x1, x2 in 0..1), 20 steps is far below a pixel.
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

const easeInOut = bezierFrom(EASE.inOut);
const easeOut = bezierFrom(EASE.out);

export function clamp01(v: number): number {
  return Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;
}

/** The distance from (x, y) to the farthest corner of a w x h box: how far the wave must travel to cover it. */
export function waveReach(w: number, h: number, x: number, y: number): number {
  return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
}

/** The half width of the dot band for a box: a third of the short side, kept between 24 and 64 px. */
export function waveBand(w: number, h: number): number {
  return Math.min(64, Math.max(24, Math.min(w, h) / 3));
}

export interface WaveFrame {
  /** Radius of the seam's centre from the origin, px. */
  radius: number;
  /** Radius inside which the new view shows, px. */
  reveal: number;
  /** Radius inside which the old view is cut away, px. */
  cut: number;
  /** Strength of the trail of loose dots behind the seam, 0 to 1. */
  trail: number;
  /** Opacity of the whole dot layer, 0 to 1. */
  alpha: number;
  /** True once the moment is over: the old view can go. */
  done: boolean;
}

/**
 * Where everything is `elapsed` ms in. Burst: the seam grows out of the press to one band wide (ease out). Sweep:
 * it crosses to the far corner and past it by a band (ease in-out, so it gathers and lands). Settle: the trail
 * fades (ease out). The new view starts a little behind the seam's centre and the old one is cut a little ahead,
 * so the dots are all that shows across the seam.
 */
export function waveFrame(elapsed: number, reach: number, band: number): WaveFrame {
  const { burst, sweep, settle } = WAVE_BEATS;
  const start = band * 0.9;
  let radius: number;
  let trail = 1;
  let alpha = 1;
  if (elapsed < burst) {
    radius = start * easeOut(elapsed / burst);
  } else if (elapsed < burst + sweep) {
    radius = start + (reach + band * 1.2 - start) * easeInOut((elapsed - burst) / sweep);
  } else {
    radius = reach + band * 1.2;
    const p = easeOut((elapsed - burst - sweep) / settle);
    trail = 1 - p;
    alpha = 1 - p;
  }
  return {
    radius,
    reveal: Math.max(0, radius - band * 0.35),
    cut: radius + band * 0.45,
    trail,
    alpha,
    done: elapsed >= WAVE_TOTAL,
  };
}

/**
 * Density of dots at `dist` px from the origin while the seam's centre is at `radius`: 0 to 1. Densest at the centre
 * (RING_PEAK, so the dither still shows a texture and never a solid block), thinning to nothing a band ahead (the
 * old view breaking up), and a loose trail of up to a quarter behind (the new view settling) that fades with `trail`.
 */
export function ringDensity(dist: number, radius: number, band: number, trail = 1): number {
  const u = (dist - radius) / Math.max(1, band);
  if (u >= 1) return 0;
  if (u >= 0) {
    const a = 1 - u;
    return RING_PEAK * a * a;
  }
  if (u >= -1) return RING_PEAK - (-u) * (RING_PEAK - 0.25);
  // Behind the band: what is left of the core, fading over three more bands.
  return 0.25 * trail * Math.exp((u + 1) * 1.1);
}

/** The density at the seam's centre. */
export const RING_PEAK = 0.85;

/** The 4 x 4 ordered dither matrix, as thresholds in (0, 1). */
export const BAYER4: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** A fixed pseudo-random value in [0, 1) for a cell, the same for the same cell and seed. */
export function cellNoise(x: number, y: number, seed = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** The threshold a cell's density must beat to light: the Bayer pattern broken up by a third of noise. */
export function cellThreshold(col: number, row: number, seed = 0): number {
  const b = BAYER4[(row & 3) * 4 + (col & 3)] ?? 0.5;
  return b * 0.65 + cellNoise(col, row, seed) * 0.35;
}

/** Size of a lit dot, px: small at the thin edges, three quarters of the cell at the core, so a gap always shows. Never below 1px. */
export function dotSize(density: number, cell: number): number {
  return Math.max(1, Math.round(cell * (0.3 + 0.45 * clamp01(density))));
}

/**
 * Where on the three-stop ramp a cell sits, 0 to 1: it turns with the angle around the origin, so the ring shows
 * all three colours, with a little per-cell jitter so the bands are not clean.
 */
export function rampPosition(dx: number, dy: number, col: number, row: number, seed = 0): number {
  const a = Math.atan2(dy, dx);
  return clamp01(0.5 + 0.42 * Math.sin(a * 1.5 + seed * 0.7) + (cellNoise(col, row, seed + 11) - 0.5) * 0.3);
}

/** The steps the ramp is cut into; each step is drawn as one batch. */
export const RAMP_STEPS = 12;

export type Rgb = readonly [number, number, number];

/** The ramp at `v`: low at 0, mid at 0.5, high at 1, mixed in sRGB. */
export function mixRamp(stops: readonly [Rgb, Rgb, Rgb], v: number): [number, number, number] {
  const t = clamp01(v);
  const [a, b, f] = t < 0.5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - 0.5) * 2];
  return [0, 1, 2].map((i) => Math.round((a[i] ?? 0) + ((b[i] ?? 0) - (a[i] ?? 0)) * f)) as [number, number, number];
}

/** A clip path that keeps a box `w` x `h` inside a circle (`inside`) or outside it, in the box's own px. */
export function circleClip(cx: number, cy: number, r: number, inside: boolean, w: number, h: number): string {
  const rr = Math.max(0, r);
  if (inside) return `circle(${rr.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
  const f = (n: number) => n.toFixed(1);
  // The box with the circle punched out, evenodd so the circle is a hole.
  return `path(evenodd, "M0 0H${f(w)}V${f(h)}H0Z M${f(cx - rr)} ${f(cy)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0Z")`;
}

export type WaveTone = "accent" | "success" | "spectrum";

/**
 * The colour stops for a tone, as CSS colours the component resolves at the start of a wave. Accent is the theme's
 * own accent from light to deep; success is the paid or done greens; spectrum is a warm to cool sweep for a
 * launch or a moment that is not a status.
 */
export const WAVE_TONES: Record<WaveTone, readonly [string, string, string]> = {
  accent: ["color-mix(in oklab, var(--primary) 45%, var(--background))", "var(--primary)", "color-mix(in oklab, var(--primary) 70%, var(--foreground))"],
  success: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)"],
  spectrum: ["var(--primary)", "var(--destructive)", "var(--brand-3)"],
};

/** Where the wave starts, in the box's px: a press inside it, else the centre. A press outside the box is pulled in. */
export function waveOrigin(press: { x: number; y: number } | null | undefined, w: number, h: number): { x: number; y: number } {
  if (!press || !Number.isFinite(press.x) || !Number.isFinite(press.y)) return { x: w / 2, y: h / 2 };
  return { x: Math.min(w, Math.max(0, press.x)), y: Math.min(h, Math.max(0, press.y)) };
}
