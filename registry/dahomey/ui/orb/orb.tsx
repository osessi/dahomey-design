/*
 * Ported from github.com/osessi/ifa apps/desktop/src/orb/Orb.tsx
 * Copyright 2026 Sêssi (github.com/osessi)
 * Licensed under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0
 */
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type Ref,
} from "react";

import {
  BLINK_MS,
  DEFAULT_INKS,
  GLIDE_FPS,
  HAPPY_MS,
  LOOKS,
  POINTER_IDLE_MS,
  driftInks,
  frameCap,
  initialUniforms,
  inksFromCss,
  isAnimated,
  isBreathing,
  isSettled,
  lookAt,
  lookToward,
  nextBlinkMs,
  resolvePalette,
  settledUniforms,
  stepToward,
  voiceTarget,
  type EyeStyle,
  type OrbPalette,
  type OrbState,
  type RestMode,
  type Rgb,
  type Vec2,
} from "./look";
import { OrbFallback } from "./orb-fallback";
import { OrbRenderer } from "./renderer";

export type { EyeStyle, OrbPalette, OrbState, PaletteName, RestMode } from "./look";

/** The drawing buffer never goes past 3 device pixels per CSS pixel. */
export const MAX_PIXEL_RATIO = 3;
const VOICE_TAU_MS = 70;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const hasMatchMedia = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribeReducedMotion(onChange: () => void): () => void {
  if (!hasMatchMedia()) return () => undefined;
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}
const reducedMotionNow = () => hasMatchMedia() && window.matchMedia(REDUCED_MOTION).matches;
const reducedMotionOnServer = () => false;

/**
 * Releases a WebGL context now instead of at garbage collection: browsers keep only ~16 live
 * contexts and evict the oldest past that.
 */
function loseContext(gl: WebGL2RenderingContext) {
  try {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    // Already lost.
  }
}

/** A WebGL2 context with the orb's attributes, or `null` (then the static fallback shows). */
function webgl2(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
  try {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    // The HDR passes render to half-float targets: without this extension they would stay blank.
    if (!gl) return null;
    if (gl.getExtension("EXT_color_buffer_float")) return gl;
    loseContext(gl);
    return null;
  } catch {
    return null;
  }
}

/** The orb's renderer on `canvas` and its context, or `null` without a usable WebGL2. */
function createRenderer(
  canvas: HTMLCanvasElement,
): { renderer: OrbRenderer; gl: WebGL2RenderingContext } | null {
  const gl = webgl2(canvas);
  if (!gl) return null;
  try {
    return { renderer: new OrbRenderer(canvas, gl), gl };
  } catch {
    loseContext(gl);
    return null;
  }
}

/** Any CSS colour (hex, rgb, oklch…) as `rgb(r, g, b)`, through a 1×1 2D canvas; "" when unreadable. */
function resolveColor(css: string): string {
  if (!css) return "";
  try {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!ctx) return "";
    const sentinel = "rgba(1, 2, 3, 0)";
    ctx.fillStyle = sentinel;
    ctx.fillStyle = css;
    // An invalid colour leaves the sentinel in place.
    if (ctx.fillStyle === sentinel) return "";
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a ? `rgb(${r}, ${g}, ${b})` : "";
  } catch {
    return "";
  }
}

/** The sphere's inks from the theme (`--primary`, `--brand-2`) as seen from `el`. */
function readInks(el: HTMLElement): readonly [Rgb, Rgb] {
  const style = getComputedStyle(el);
  return inksFromCss(
    resolveColor(style.getPropertyValue("--primary").trim()),
    resolveColor(style.getPropertyValue("--brand-2").trim()),
  );
}

const sameInks = (a: readonly [Rgb, Rgb], b: readonly [Rgb, Rgb]) =>
  a.every((c, i) => c.every((v, j) => v === b[i]![j]));

export interface OrbProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "children" | "role"> {
  /** What the orb is doing. */
  state?: OrbState;
  /** Width and height in CSS pixels. */
  size?: number;
  /** The eyes follow the pointer anywhere in the page, then relax to the centre. */
  followPointer?: boolean;
  /** Makes the orb a button; a click also shows happy eyes. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Eye style: `"soft"` almonds (default), `"almond"` with pupils, or vertical `"pills"`. */
  eyes?: EyeStyle;
  /** At rest: `"breathe"` slowly (default) or stay `"still"`, only the eyes blinking. */
  rest?: RestMode;
  /**
   * The sphere's two inks: `"theme"` (default, the live `--primary` and `--brand-2`), a named
   * palette (`"indigo"`, `"violet"`, `"blue"`, `"laterite"`, `"kente"`, `"ouidah"`) or two hex
   * colours. An invalid colour falls back to indigo.
   */
  palette?: OrbPalette;
  /** The inks glide slowly through indigo, violet and blue (30 s cycle); frozen under reduced motion. */
  drift?: boolean;
  /**
   * Accessible name. Without it the orb is decorative (`aria-hidden`); a clickable orb
   * without a label is named « Ifa ».
   */
  label?: string;
  /**
   * Start already in `state` instead of gliding in from rest: the first frame is the state's
   * still (no motion yet), so the live orb can take over from a picture of it without a jump.
   */
  settled?: boolean;
  /** Called once the first frame is drawn (never without WebGL2). */
  onFirstFrame?: () => void;
  /**
   * A real voice level 0..1, read every frame (a microphone or speech meter): the living
   * contour follows it instead of the made-up voice of the active states.
   */
  level?: () => number;
}

/**
 * The Ifa orb: a volumetric glass sphere with eyes, drawn live by WebGL2 (three.js, one shader
 * plus a small bloom) at the device's full resolution on a transparent canvas. It renders only
 * while something moves and is on screen; a static vector fallback replaces it without WebGL2
 * or when reduced motion is requested.
 */
export function Orb({
  state = "sleeping",
  size = 96,
  followPointer = true,
  onClick,
  eyes = "soft",
  rest: restMode = "breathe",
  palette = "theme",
  drift = false,
  label,
  settled = false,
  onFirstFrame,
  level,
  className,
  style,
  ...rest
}: OrbProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);
  const [themeInks, setThemeInks] = useState<readonly [Rgb, Rgb]>(DEFAULT_INKS);
  const reduced = useSyncExternalStore(subscribeReducedMotion, reducedMotionNow, reducedMotionOnServer);
  const live3d = !failed && !reduced;
  // A colour pair is often written inline: its content, not its identity, decides.
  const paletteKey = typeof palette === "string" ? palette : JSON.stringify(palette);
  const inks = useMemo(
    () => (drift ? driftInks(0, true) : resolvePalette(palette, themeInks)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paletteKey, drift, themeInks],
  );

  // Read by the render loop without restarting it.
  const live = useRef({ state, eyes, followPointer, size, inks, rest: restMode, drift, onFirstFrame, level });
  useEffect(() => {
    live.current = { state, eyes, followPointer, size, inks, rest: restMode, drift, onFirstFrame, level };
  });
  const startSettled = useRef(settled);
  const loop = useRef<{ wake: () => void; resize: () => void; happyAt: number }>({
    wake: () => undefined,
    resize: () => undefined,
    happyAt: -Infinity,
  });

  // The inks follow the theme live: any attribute change on the root (class, data-theme, style).
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const read = () => {
      const next = readInks(el);
      setThemeInks((cur) => (sameInks(cur, next) ? cur : next));
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true });
    return () => watch.disconnect();
  }, []);

  useEffect(() => loop.current.wake(), [state, eyes, followPointer, inks, restMode, drift]);
  useEffect(() => loop.current.resize(), [size]);

  useEffect(() => {
    const host = hostRef.current;
    if (!live3d || !host) return;
    // Each run of this effect owns its canvas and context (StrictMode mounts twice): created
    // here, released and removed in the cleanup.
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%;background:transparent";
    host.appendChild(canvas);
    const created = createRenderer(canvas);
    if (!created) {
      canvas.remove();
      // WebGL2 is an external system: whether it works is only known once a canvas asks for it.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true);
      return;
    }
    const { renderer, gl } = created;
    const handle = loop.current;

    let u = startSettled.current ? settledUniforms(live.current.state) : initialUniforms();
    let drawn = false;
    let voice = 0;
    let time = 0;
    let spin = 0;
    let markAngle = 0;
    let beadAngle = 0;
    let sparkAngle = 0;
    // Time spent drifting: it only runs while frames are drawn, so a pause never jumps.
    let driftMs = 0;
    let last = -1;
    let raf = 0;
    // Waits for the next allowed frame (never polls rAF at the display rate).
    let pace = 0;
    let blinkAt = -Infinity;
    let blinkTimer = 0;
    let relaxTimer = 0;
    let cursor: Vec2 = [0, 0];
    let pointerAt = -Infinity;
    let offscreen = false;
    // The canvas' measured CSS size and, when the browser reports it, its exact device-pixel size.
    let cssBox: [number, number] | null = null;
    let devicePixels: [number, number] | null = null;
    const hidden = () => document.hidden || offscreen;

    const tick = (now: number) => {
      raf = 0;
      const {
        state: s,
        eyes: eyeStyle,
        followPointer: follow,
        inks: ink,
        rest: restPref,
        drift: drifting,
      } = live.current;
      const continuous = frameCap(s, false, restPref, drifting);
      const breathing = isBreathing(s, restPref, false);
      // A still orb keeps its nebula frozen, even while its inks drift.
      const flowing = isAnimated(s, false) || breathing;
      // Glides, blinks and happy eyes still render in a still state.
      const cap = continuous || GLIDE_FPS;
      const wait = last < 0 ? 0 : 1000 / cap - (now - last) - 2;
      if (wait > 0) {
        pace = window.setTimeout(() => {
          pace = 0;
          raf = requestAnimationFrame(tick);
        }, wait);
        return;
      }
      // After an idle pause the first frame starts from zero: transitions never jump.
      const dt = last < 0 ? 0 : Math.min(100, now - last);
      last = now;

      // The page pointer, eased by the glide; back to the centre once it rests.
      const pointerLive = follow && performance.now() - pointerAt < POINTER_IDLE_MS;
      const target = LOOKS[s];
      const look = lookAt(s, pointerLive ? cursor : [0, 0]);
      const running = continuous > 0;
      if (drifting) driftMs += dt;
      if (flowing) {
        const sec = dt / 1000;
        time += sec;
        spin += sec * (0.1 + u.energy * 0.3);
        markAngle += sec * u.markSpeed;
        beadAngle += sec * 0.8;
        sparkAngle += sec * 3.2;
      }
      u = stepToward(u, target, look, dt);
      const heard = live.current.level;
      const vt = heard && s !== "sleeping" ? 0.12 + 0.88 * Math.min(1, Math.max(0, heard() || 0)) : voiceTarget(s, time);
      voice += (vt - voice) * (1 - Math.exp(-dt / VOICE_TAU_MS));

      const blinkT = (now - blinkAt) / BLINK_MS;
      const blink = blinkT >= 0 && blinkT < 1 ? Math.sin(blinkT * Math.PI) : 0;
      const happyT = performance.now() - loop.current.happyAt;
      const happyOn = happyT >= 0 && happyT < HAPPY_MS;
      const happy = happyOn ? Math.min(1, happyT / 120, (HAPPY_MS - happyT) / 220) : 0;
      const bounce = happyOn ? Math.sin(happyT * 0.012) * 0.016 * (1 - happyT / HAPPY_MS) : 0;
      const scale = breathing ? 1 + 0.016 * Math.sin(time * 1.6) : 1;

      renderer.render({
        u,
        time,
        spin,
        markAngle,
        beadAngle,
        sparkAngle,
        voice,
        scale,
        open: u.open * (1 - blink),
        happy,
        bounce,
        accent: drifting ? driftInks(driftMs) : ink,
        eyes: eyeStyle,
      });
      // The first frame at the measured size (a resize would blank the buffer again).
      if (!drawn && (cssBox || !sizes)) {
        drawn = true;
        live.current.onFirstFrame?.();
      }

      const more =
        running ||
        !isSettled(u, target, look) ||
        blink > 0 ||
        blinkT < 0 ||
        happyOn ||
        Math.abs(voice - vt) > 0.004;
      if (more && !hidden()) raf = requestAnimationFrame(tick);
      else last = -1;
    };

    const wake = () => {
      if (!raf && !pace && !hidden()) raf = requestAnimationFrame(tick);
    };

    // The drawing buffer in device pixels: CSS size × pixel ratio (capped), one shader sample
    // per physical pixel. The reported device-pixel box only corrects rounding: some browsers
    // (emulated scale factors) report it in CSS pixels.
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const [cw, ch] = cssBox ?? [live.current.size, live.current.size];
      let [w, h] = [Math.round(cw * ratio), Math.round(ch * ratio)];
      if (devicePixels && Math.abs(devicePixels[0] - w) <= 1 && Math.abs(devicePixels[1] - h) <= 1)
        [w, h] = devicePixels;
      renderer.setDrawingSize(w, h);
      // A new buffer is blank: draw it again.
      last = -1;
      if (!raf && !pace && !hidden()) raf = requestAnimationFrame(tick);
    };
    handle.wake = wake;
    handle.resize = resize;

    let sizes: ResizeObserver | null = null;
    if (typeof ResizeObserver === "function") {
      sizes = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        cssBox = [entry.contentRect.width, entry.contentRect.height];
        const box = entry.devicePixelContentBoxSize?.[0];
        devicePixels = box ? [box.inlineSize, box.blockSize] : null;
        resize();
      });
      try {
        sizes.observe(canvas, { box: "device-pixel-content-box" });
      } catch {
        sizes.observe(canvas);
      }
    }
    // Moving to a screen of another scale changes the device pixel ratio, not the CSS size.
    let dprQuery: MediaQueryList | null = null;
    const watchDpr = () => {
      dprQuery?.removeEventListener?.("change", onDpr);
      dprQuery = hasMatchMedia()
        ? window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
        : null;
      dprQuery?.addEventListener?.("change", onDpr);
    };
    function onDpr() {
      resize();
      watchDpr();
    }
    watchDpr();

    // Blinks every 3.5–9 s while visible.
    const scheduleBlink = () => {
      blinkTimer = window.setTimeout(() => {
        if (!hidden()) {
          blinkAt = performance.now();
          wake();
        }
        scheduleBlink();
      }, nextBlinkMs(Math.random));
    };
    scheduleBlink();

    const onPointer = (e: PointerEvent) => {
      if (!live.current.followPointer) return;
      const r = canvas.getBoundingClientRect();
      cursor = lookToward(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      pointerAt = performance.now();
      window.clearTimeout(relaxTimer);
      relaxTimer = window.setTimeout(wake, POINTER_IDLE_MS + 20);
      wake();
    };
    // The pointer left the page: the eyes come back to the centre.
    const onLeave = () => {
      pointerAt = -Infinity;
      wake();
    };
    const onVisibility = () => {
      if (!hidden()) wake();
    };
    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver((entries) => {
            offscreen = !entries.some((e) => e.isIntersecting);
            onVisibility();
          })
        : null;
    io?.observe(canvas);
    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(pace);
      window.clearTimeout(blinkTimer);
      window.clearTimeout(relaxTimer);
      sizes?.disconnect();
      io?.disconnect();
      dprQuery?.removeEventListener?.("change", onDpr);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      // Unhooked before the forced loss below, which must not switch to the fallback.
      canvas.removeEventListener("webglcontextlost", onLost);
      handle.wake = () => undefined;
      handle.resize = () => undefined;
      renderer.dispose();
      loseContext(gl);
      canvas.remove();
    };
    // A lost context (or failure) tears all of this down: the static fallback takes over.
  }, [live3d]);

  const box: CSSProperties = {
    position: "relative",
    display: "inline-block",
    width: size,
    height: size,
    flex: "none",
    padding: 0,
    margin: 0,
    border: 0,
    background: "transparent",
    lineHeight: 0,
    verticalAlign: "middle",
    ...style,
  };
  // Decorative unless labelled: an unnamed image would only add noise for screen readers.
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  const content = live3d ? (
    <span ref={hostRef} style={{ display: "block", width: "100%", height: "100%" }} />
  ) : (
    <OrbFallback state={state} eyes={eyes} inks={inks} />
  );

  if (onClick) {
    return (
      <button
        {...rest}
        ref={wrapRef as Ref<HTMLButtonElement>}
        type="button"
        aria-label={label ?? "Ifa"}
        data-orb-state={state}
        className={className}
        style={{ cursor: "pointer", ...box }}
        onClick={(e) => {
          loop.current.happyAt = performance.now();
          loop.current.wake();
          onClick(e);
        }}
      >
        {content}
      </button>
    );
  }
  return (
    <div
      {...a11y}
      {...rest}
      ref={wrapRef as Ref<HTMLDivElement>}
      data-orb-state={state}
      className={className}
      style={box}
    >
      {content}
    </div>
  );
}
