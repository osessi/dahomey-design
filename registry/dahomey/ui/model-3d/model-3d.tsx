"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { hasWebGL2, renderMode, type Model3DPreset } from "./motion";
import type { ViewHandle, ViewProps } from "./stage";

export { MODEL3D_PRESETS, type Model3DPreset } from "./motion";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const hasMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
function subscribeReduced(onChange: () => void) {
  if (!hasMatchMedia()) return () => undefined;
  const q = window.matchMedia(REDUCED_MOTION);
  q.addEventListener?.("change", onChange);
  return () => q.removeEventListener?.("change", onChange);
}
const reducedNow = () => hasMatchMedia() && window.matchMedia(REDUCED_MOTION).matches;

/** Any CSS colour or `var(--token)` (looked up on `el`) as the canvas reads it; "" when unreadable. */
export function cssColor(value: string | undefined, el: Element): string {
  if (!value) return "";
  const token = /^var\((--[\w-]+)\)$/.exec(value.trim());
  return token ? getComputedStyle(el).getPropertyValue(token[1]!).trim() : value;
}

type StageModule = typeof import("./stage");
let stageModule: Promise<StageModule> | null = null;
/** three.js and the stage load with the first model that comes into view, once for the page. */
export const loadStage = () => (stageModule ??= import("./stage"));

/** WebGL2 is checked once per page (assumed on the server, so its markup matches a WebGL browser). */
let webgl: boolean | null = null;
const webglNow = () => (webgl ??= hasWebGL2());
const noop = () => () => undefined;

export interface Model3DProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** URL of the .glb model (meshopt-compressed models are supported). */
  src: string;
  /** A picture of the model: shown while it loads, and instead of it without WebGL. */
  fallbackSrc?: string;
  /** Accessible name; without it the model is decorative. */
  label?: string;
  /** Width and height in CSS pixels, or any CSS length ("100%"). Default 240. */
  size?: number | string;
  /** Material look of the themed parts: as modelled, matte, glossy, glass, silver; clay greys it all. */
  preset?: Model3DPreset;
  /** Main colour (CSS colour or `var(--token)`); the theme's `--primary` by default. */
  color?: string;
  /** Second colour; `--brand-2` by default. */
  accent?: string;
  /** Third colour; `--brand-3` by default. */
  third?: string;
  /** Tilts toward the pointer and turns when dragged (with inertia). Default true. */
  interactive?: boolean;
  /** Extra turn in degrees, added to the model's resting turn. */
  turn?: number;
  /** Drawn first on every frame, at full rate, whatever else is on the page (a detail view). */
  priority?: boolean;
  /** Keeps its last frame and draws nothing (under a dialog, in a closed tab). */
  paused?: boolean;
  /** Device pixels per CSS pixel, at most (2 by default; 1.5 suits grids of many models). */
  maxPixelRatio?: number;
  /** Parts shade each other (a shadow map). Default true; turn off in grids. */
  shadows?: boolean;
}

/**
 * A 3D model drawn live by WebGL (three.js), in the theme's colours. It loads when it comes into
 * view; every model on the page shares one renderer. It sways when idle, tilts toward the
 * pointer, turns when dragged and keeps its momentum, and plays its gesture (a lid opens, a drum
 * beats) on hover, focus or tap. Arrow keys turn it. Under reduced motion it is one still frame;
 * without WebGL, `fallbackSrc` shows.
 */
export function Model3D({
  src,
  fallbackSrc,
  label,
  size = 240,
  preset = "auto",
  color,
  accent,
  third,
  interactive = true,
  turn = 0,
  priority = false,
  paused = false,
  maxPixelRatio,
  shadows = true,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  onPointerDown,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}: Model3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ViewHandle | null>(null);
  const [failed, setFailed] = useState(false);
  // Without IntersectionObserver (old browsers, tests) the model counts as in view at once.
  const [inView, setInView] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver !== "function");
  const [ready, setReady] = useState(false);
  const noGL = !useSyncExternalStore(noop, webglNow, () => true);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, () => false);
  const mode = renderMode({ webgl: !noGL, reduced, failed });

  // Read by the stage without re-attaching.
  const live = useRef({ color, accent, third });
  useEffect(() => {
    live.current = { color, accent, third };
  });

  // Loaded on view: nothing (not even three.js) is fetched before the model nears the screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || inView) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setInView(true), { rootMargin: "900px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView || failed || noGL) return;
    let cancelled = false;
    let h: ViewHandle | null = null;
    let ro: ResizeObserver | null = null;
    loadStage().then(
      ({ attachModel }) => {
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const colors: ViewProps["colors"] = () => {
          const el = wrapRef.current ?? canvas;
          return {
            primary: cssColor(live.current.color, el) || cssColor("var(--primary)", el),
            brand2: cssColor(live.current.accent, el) || cssColor("var(--brand-2)", el),
            brand3: cssColor(live.current.third, el) || cssColor("var(--brand-3)", el),
          };
        };
        h = attachModel(
          canvas,
          { src, preset, colors, reduced, interactive, yaw: (turn * Math.PI) / 180, priority, paused, maxPixelRatio, shadows },
          () => setFailed(true),
          () => setReady(true),
        );
        handle.current = h;
        ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => h?.resize()) : null;
        ro?.observe(canvas);
      },
      () => setFailed(true),
    );
    return () => {
      cancelled = true;
      ro?.disconnect();
      h?.detach();
      handle.current = null;
    };
    // Options travel through `update` below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, failed, noGL]);

  useEffect(() => {
    handle.current?.update({ src, preset, reduced, interactive, yaw: (turn * Math.PI) / 180, priority, paused, maxPixelRatio, shadows });
  }, [src, preset, reduced, interactive, turn, priority, paused, maxPixelRatio, shadows]);
  useEffect(() => {
    handle.current?.recolor();
  }, [color, accent, third]);

  // Drag to turn: horizontal moves turn the model, vertical ones still scroll the page.
  const dragFrom = useRef<number | null>(null);
  const moved = useRef(0);
  const local = (e: PointerEvent<HTMLDivElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
  };

  const box: CSSProperties = {
    position: "relative",
    display: "inline-block",
    width: size,
    height: size,
    flex: "none",
    lineHeight: 0,
    verticalAlign: "middle",
    touchAction: interactive ? "pan-y" : undefined,
    cursor: interactive && mode !== "fallback" ? "grab" : undefined,
    userSelect: "none",
    ...style,
  };
  const fill: CSSProperties = { position: "absolute", inset: 0, display: "block", width: "100%", height: "100%" };
  const showPicture = fallbackSrc && (mode === "fallback" || !ready);
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };

  return (
    <div
      {...a11y}
      {...rest}
      ref={wrapRef}
      tabIndex={interactive && label ? 0 : rest.tabIndex}
      data-model-mode={mode}
      data-model-ready={ready || undefined}
      className={className}
      style={box}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") handle.current?.hover(true);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        handle.current?.hover(false);
        if (interactive) handle.current?.pointer(null);
        onPointerLeave?.(e);
      }}
      onPointerMove={(e) => {
        if (interactive) {
          if (dragFrom.current !== null) {
            const dx = e.clientX - dragFrom.current;
            dragFrom.current = e.clientX;
            moved.current += Math.abs(dx);
            handle.current?.drag(dx);
          } else if (e.pointerType === "mouse") handle.current?.pointer(local(e));
        }
        onPointerMove?.(e);
      }}
      onPointerDown={(e) => {
        if (interactive && e.button === 0) {
          dragFrom.current = e.clientX;
          moved.current = 0;
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        if (dragFrom.current !== null) {
          dragFrom.current = null;
          handle.current?.dragEnd();
          // A touch that did not drag is a tap: the gesture plays.
          if (moved.current < 6 && e.pointerType !== "mouse") handle.current?.tap();
        }
      }}
      onClickCapture={(e) => {
        // A drag that turned the model is not a click on what holds it (a card, a link).
        if (moved.current > 6) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = 0;
        }
      }}
      onPointerCancel={() => {
        if (dragFrom.current !== null) handle.current?.dragEnd();
        dragFrom.current = null;
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) handle.current?.hover(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        handle.current?.hover(false);
        onBlur?.(e);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        if (interactive && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          handle.current?.nudge(e.key === "ArrowLeft" ? -0.35 : 0.35);
        }
        onKeyDown?.(e);
      }}
    >
      {showPicture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fallbackSrc} alt="" draggable={false} decoding="async" loading="lazy" style={{ ...fill, objectFit: "contain" }} data-model-fallback="" />
      ) : null}
      {mode !== "fallback" ? <canvas ref={canvasRef} style={{ ...fill, opacity: ready ? 1 : 0 }} /> : null}
    </div>
  );
}

/**
 * A PNG of a model, `size` px square on a transparent background, rendered from its 3D scene
 * in the given look and the theme's colours. `null` without WebGL.
 */
export async function renderModel3DPng(
  options: { src: string; preset?: Model3DPreset; colors: { primary: string; brand2: string; brand3: string }; turn?: number },
  size: number,
): Promise<Blob | null> {
  if (!webglNow()) return null;
  const { renderModelPng } = await loadStage();
  return renderModelPng({ src: options.src, preset: options.preset ?? "auto", colors: () => options.colors, yaw: ((options.turn ?? 0) * Math.PI) / 180 }, size);
}
