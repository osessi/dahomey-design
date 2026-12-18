"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  createLightRailsRenderer,
  cssFallback,
  motionTime,
  normalizeSettings,
  renderLightRailsImage,
  type LightRailsRenderer,
  type LightRailsSettings,
} from "./light-rails-core";
import { getLightRailsPreset, type LightRailsPresetId } from "./light-rails-presets";

export type { LightRailsMotion, LightRailsSettings, LightRailsShape } from "./light-rails-core";
export { LIGHT_RAILS_PRESETS, type LightRailsPresetId } from "./light-rails-presets";

export type LightRailsHandle = {
  /** The live canvas (for captureStream, for instance); null while WebGL is missing. */
  readonly canvas: HTMLCanvasElement | null;
  /** The current frame at any size in device pixels, on a new canvas (PNG export). */
  snapshot(width: number, height: number): HTMLCanvasElement | null;
  /** The clock in seconds of motion, as the last frame used it. */
  readonly time: number;
};

export type LightRailsProps = Partial<LightRailsSettings> & {
  /** A named starting point (lagune, harmattan, ganvie…); the other props override it. */
  preset?: LightRailsPresetId;
  /** Freeze the animation on its current frame. */
  paused?: boolean;
  /** The moment shown when motion is reduced, still or paused before the first frame, in seconds. */
  stillAt?: number;
  /** Highest device pixel ratio used for the drawing buffer (sharpness against cost). */
  maxDpr?: number;
  /** Ignore prefers-reduced-motion (a studio preview the person started themself). */
  ignoreReducedMotion?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Content laid over the light (text, buttons): it sits above the canvas. */
  children?: React.ReactNode;
  ref?: React.Ref<LightRailsHandle>;
};

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Luminous rails drawn by a WebGL shader: a fan, a spiral, orbits, a horizon, rays, ribbons or
 * waves of thin strokes, coloured by a 2 to 6 stop gradient, with trails, drift or pulse.
 * Decorative (aria-hidden). It pauses off screen and in a hidden tab, shows one still frame under
 * prefers-reduced-motion, and a CSS gradient when WebGL is unavailable.
 */
export function LightRails({ preset, paused = false, stillAt = 3.2, maxDpr = 2, ignoreReducedMotion = false, className, style, children, ref, ...props }: LightRailsProps) {
  const base = getLightRailsPreset(preset)?.settings;
  const settings = React.useMemo(
    () => normalizeSettings(props, base),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [base, JSON.stringify(props)],
  );
  const hostRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const settingsRef = React.useRef(settings);
  const timeRef = React.useRef(0);
  const drawRef = React.useRef<() => void>(() => {});
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const pausedRef = React.useRef(paused);

  React.useImperativeHandle(
    ref,
    () => ({
      get canvas() {
        return failed ? null : canvasRef.current;
      },
      get time() {
        return motionTime(settingsRef.current, timeRef.current, stillAt);
      },
      snapshot(width, height) {
        return renderLightRailsImage(settingsRef.current, width, height, { time: motionTime(settingsRef.current, timeRef.current, stillAt) });
      },
    }),
    [failed, stillAt],
  );

  React.useEffect(() => {
    settingsRef.current = settings;
    drawRef.current();
  }, [settings]);

  React.useEffect(() => {
    pausedRef.current = paused;
    drawRef.current();
  }, [paused]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // A fresh canvas per mount: a released context cannot be taken again on the same element.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "absolute inset-0 block size-full";
    host.append(canvas);
    canvasRef.current = canvas;
    let renderer: LightRailsRenderer | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;
    let tabVisible = document.visibilityState !== "hidden";
    const reducedQuery = window.matchMedia(REDUCED);
    let reduced = !ignoreReducedMotion && reducedQuery.matches;
    let started = false;

    const animating = () => !reduced && !pausedRef.current && settingsRef.current.motion !== "still" && settingsRef.current.speed > 0;
    const frame = () => {
      if (!renderer) return;
      const s = settingsRef.current;
      renderer.render(s, reduced || (!started && pausedRef.current) ? stillAt : motionTime(s, timeRef.current, stillAt));
      if (!started) {
        started = true;
        setReady(true);
      }
    };
    const loop = (now: number) => {
      raf = 0;
      if (last) timeRef.current += Math.min(0.1, (now - last) / 1000);
      last = now;
      frame();
      schedule();
    };
    const schedule = () => {
      if (raf || !visible || !tabVisible || !animating()) {
        last = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    /** A settings change or a resize: redraw now, and (re)start the loop if it should run. */
    drawRef.current = () => {
      frame();
      schedule();
    };

    const size = () => {
      if (!renderer) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      renderer.resize(rect.width * dpr, rect.height * dpr, dpr);
      frame();
    };

    const init = () => {
      renderer = createLightRailsRenderer(canvas);
      if (!renderer) {
        setFailed(true);
        return;
      }
      setFailed(false);
      size();
      schedule();
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      renderer = null;
      setFailed(true);
    };
    const onRestored = () => init();
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const resizeObserver = new ResizeObserver(size);
    resizeObserver.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    io.observe(canvas);
    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      schedule();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onReduced = () => {
      reduced = !ignoreReducedMotion && reducedQuery.matches;
      drawRef.current();
    };
    reducedQuery.addEventListener("change", onReduced);

    init();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      drawRef.current = () => {};
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedQuery.removeEventListener("change", onReduced);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      renderer?.dispose();
      renderer = null;
      canvas.remove();
      canvasRef.current = null;
    };
  }, [maxDpr, stillAt, ignoreReducedMotion]);

  return (
    <div className={cn("relative isolate overflow-hidden", className)} style={{ background: settings.background, ...style }} data-slot="light-rails">
      <div aria-hidden="true" className="absolute inset-0" style={{ background: cssFallback(settings), opacity: ready && !failed ? 0 : 1, transition: "opacity 400ms ease" }} />
      <div ref={hostRef} aria-hidden="true" className="absolute inset-0" style={{ opacity: ready && !failed ? 1 : 0, transition: "opacity 500ms ease" }} />
      {children !== undefined && <div className="relative z-10 h-full">{children}</div>}
    </div>
  );
}
