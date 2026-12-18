"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { MAX_COLORS, MIN_COLORS, meshLayers, meshLayout } from "@/components/dahomey/lumieres/gradient-core";
import { usePageVisible, useInView, useReducedMotion, useThemeVersion } from "@/components/dahomey/lumieres/gradient-hooks";
import { createMeshRenderer, resolveColor, type MeshRenderer } from "@/components/dahomey/lumieres/mesh-gradient-gl";

/**
 * The theme's own mesh, used when no colours are given: the page colour as a calm ground, one soft
 * mass of the primary entering from the top left, a quiet touch of the second colour bottom right.
 */
export const THEME_MESH_COLORS = [
  "var(--background)",
  "var(--background)",
  "var(--background)",
  "color-mix(in oklab, var(--primary) 78%, var(--background))",
  "color-mix(in oklab, var(--brand-2, var(--primary)) 32%, var(--background))",
];
export const THEME_MESH_POINTS = [
  { x: 100, y: 0 },
  { x: 0, y: 100 },
  { x: 55, y: 55 },
  { x: -6, y: -14 },
  { x: 106, y: 112 },
];

export type MeshGradientProps = {
  /** 2 to 8 CSS colours: hex, var(--token), oklch()… Defaults to the theme's colours. */
  colors?: string[];
  /** Where each colour sits, in percent of the frame; a seeded spread when missing. */
  points?: { x: number; y: number }[];
  /** Speed of the drift: 0 still, 1 lively. */
  speed?: number;
  /** Size of the folds: below 1 wide and slow, above 2 small and busy. */
  noiseScale?: number;
  /** How far the folds bend the colours, 0 to 1. */
  distortion?: number;
  /** Film grain, 0 to 1. */
  grain?: number;
  /** Changes the layout of the points and the noise. */
  seed?: number;
  /** false: one still frame. */
  animate?: boolean;
  /** Drawing resolution cap; 2 keeps Retina sharp. */
  maxDpr?: number;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * An animated mesh gradient in raw WebGL: colour points that drift on slow orbits, blended in
 * OKLab, folded by fractal noise, with film grain. Decoration only (aria-hidden). Before WebGL
 * starts, without WebGL, and in tests, a CSS version of the same colours shows instead; under
 * prefers-reduced-motion it draws one still frame. It pauses off screen and in a hidden tab, and
 * releases its WebGL context when it unmounts.
 */
export function MeshGradient({
  colors: colorsProp,
  points: pointsProp,
  speed = 0.12,
  noiseScale = 0.8,
  distortion = 0.4,
  grain = 0.12,
  seed = 1,
  animate = true,
  maxDpr = 2,
  className,
  style,
}: MeshGradientProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const layer = React.useRef<HTMLDivElement>(null);
  const renderer = React.useRef<MeshRenderer | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const colors = colorsProp ?? THEME_MESH_COLORS;
  const points = colorsProp ? pointsProp : (pointsProp ?? THEME_MESH_POINTS);
  const reduced = useReducedMotion();
  const visible = usePageVisible();
  const inView = useInView(host);
  const theme = useThemeVersion();
  const time = React.useRef(seed * 3.7);
  const running = animate && !reduced && visible && inView && speed > 0;

  const list = React.useMemo(() => {
    const c = colors.slice(0, MAX_COLORS);
    while (c.length < MIN_COLORS) c.push(c[c.length - 1] ?? "#888888");
    return c;
  }, [colors]);
  const key = list.join("|");
  const spots = React.useMemo(() => (points?.length === list.length ? points : meshLayout(list.length, seed)), [points, list.length, seed]);
  const spotsKey = spots.map((p) => `${p.x},${p.y}`).join(";");

  const settings = React.useCallback(
    () => ({ colors: list.map((c) => resolveColor(c, host.current)), points: spots, speed, noiseScale, distortion, grain, seed }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, spotsKey, speed, noiseScale, distortion, grain, seed, theme],
  );

  // A canvas of its own for each mount (a released context cannot be used again), freed on unmount.
  React.useEffect(() => {
    const parent = layer.current;
    if (!parent) return;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 size-full";
    const r = createMeshRenderer(canvas, settings());
    if (!r) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL is only known here
      setFailed(true);
      return;
    }
    parent.appendChild(canvas);
    renderer.current = r;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    if (rect.width && rect.height) {
      r.resize(rect.width * dpr, rect.height * dpr);
      r.draw(time.current);
      setReady(true);
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      r.destroy();
      canvas.remove();
      renderer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Size the drawing buffer to the element, at most maxDpr device pixels per CSS pixel.
  React.useEffect(() => {
    const el = host.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const r = renderer.current;
      if (!r) return;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      r.resize(entry.contentRect.width * dpr, entry.contentRect.height * dpr);
      r.draw(time.current);
      setReady(true);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxDpr]);

  // New settings: apply them and draw a frame, even when still.
  React.useEffect(() => {
    const r = renderer.current;
    if (!r) return;
    r.update(settings());
    r.draw(time.current);
  }, [settings]);

  // The loop, only while it should run.
  React.useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      time.current += dt * speed;
      renderer.current?.draw(time.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, speed]);

  const fallback = `${meshLayers(list.map((color, i) => ({ color, ...spots[i] })))}, ${list[0]}`;

  return (
    <div ref={host} aria-hidden className={cn("relative overflow-hidden", className)} style={{ background: fallback, ...style }} data-mesh-state={failed ? "fallback" : ready ? "webgl" : "loading"}>
      {!failed && <div ref={layer} className={cn("absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")} />}
      {failed && grain > 0 && <GrainLayer amount={grain} />}
    </div>
  );
}

/** A still grain over the CSS fallback, so it keeps the same texture. */
function GrainLayer({ amount }: { amount: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 mix-blend-overlay"
      style={{
        opacity: Math.min(1, amount * 1.4),
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}
