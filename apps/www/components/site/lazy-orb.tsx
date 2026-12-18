"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import { ORB_STILLS, ORB_STILL_SIZE } from "@/lib/orb-stills";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { DEFAULT_INKS, resolvePalette } from "@/registry/dahomey/ui/orb/look";
import type { OrbState } from "@/registry/dahomey/ui/orb/look";
import type { OrbProps } from "@/registry/dahomey/ui/orb/orb";
import { OrbFallback } from "@/registry/dahomey/ui/orb/orb-fallback";

const REDUCED = "(prefers-reduced-motion: reduce)";
const EVENTS = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;

// One flag for the page, set at the visitor's first interaction. Listening starts when this
// module loads, so an interaction that happens before any orb mounts (the click that opens a
// panel) still counts.
let interacted = false;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  const on = () => {
    interacted = true;
    EVENTS.forEach((e) => window.removeEventListener(e, on, true));
    listeners.forEach((l) => l());
  };
  EVENTS.forEach((e) => window.addEventListener(e, on, { passive: true, capture: true }));
}
function subscribeInteraction(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function subscribeReduced(onChange: () => void) {
  const mql = window.matchMedia(REDUCED);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

let loaded: ComponentType<OrbProps> | null = null;
let loading: Promise<ComponentType<OrbProps>> | null = null;

/** Downloads three.js and the live orb once; every LazyOrb shares it. */
function loadOrb(): Promise<ComponentType<OrbProps>> {
  loading ??= import("@/registry/dahomey/ui/orb/orb").then((m) => (loaded = m.Orb));
  return loading;
}

// Preload once the page has settled: after the load event, a grace period, then an idle
// moment. three.js stays out of the first load; it is ready before the first interaction.
const PRELOAD_GRACE_MS = 2500;
if (typeof window !== "undefined") {
  const idle = () =>
    window.setTimeout(() => {
      if (window.matchMedia(REDUCED).matches) return;
      const run = () => void loadOrb().catch(() => undefined);
      if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 4000 });
      else run();
    }, PRELOAD_GRACE_MS);
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}

/** Crossfade from the still to the live orb, in ms. */
export const ORB_CROSSFADE_MS = 280;

/**
 * The site's Ifa orb. It shows a still of the orb first (a frame rendered from the live
 * orb itself, in the theme's colours) and loads three.js once the page has settled, or as
 * soon as the pointer comes near. At the visitor's first interaction the live orb starts
 * on that very frame and crossfades in over the still, so nothing jumps. Under reduced
 * motion it stays the still and never loads three.js.
 */
export function LazyOrb({ className, style, size = 96, ...props }: OrbProps) {
  const active = useSyncExternalStore(subscribeInteraction, () => interacted, () => false);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [Orb, setOrb] = useState<ComponentType<OrbProps> | null>(() => loaded);
  // "still" → "fading" (the live orb drew its first frame) → "live" (the still is gone).
  const [phase, setPhase] = useState<"still" | "fading" | "live">("still");

  useEffect(() => {
    if (!active || reduced || Orb) return;
    let alive = true;
    loadOrb().then(
      (m) => alive && setOrb(() => m),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [active, reduced, Orb]);

  const intent = () => {
    if (!reduced) void loadOrb().catch(() => undefined);
  };

  const fadeTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);
  const onFirstFrame = useCallback(() => {
    // Two more frames: the live orb has its theme colours and is composited.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase((p) => (p === "still" ? "fading" : p));
        fadeTimer.current = window.setTimeout(() => setPhase("live"), ORB_CROSSFADE_MS + 40);
      }),
    );
  }, []);

  const live = Boolean(Orb) && !reduced;
  const fill = { width: "100%", height: "100%" };
  return (
    <span
      data-orb-lazy={live ? phase : "still"}
      onPointerEnter={intent}
      onFocus={intent}
      className={className}
      style={{ display: "inline-grid", flex: "none", lineHeight: 0, verticalAlign: "middle", width: size, height: size, ...style }}
    >
      {(!live || phase !== "live") && (
        <StillOrb
          {...props}
          aria-hidden={live ? true : props["aria-hidden"]}
          size={size}
          style={{ ...fill, gridArea: "1 / 1" }}
        />
      )}
      {live && Orb && (
        <span
          style={{
            ...fill,
            gridArea: "1 / 1",
            display: "block",
            opacity: phase === "still" ? 0 : 1,
            transition: `opacity ${ORB_CROSSFADE_MS}ms ease-out`,
          }}
        >
          <Orb {...props} size={size} settled onFirstFrame={onFirstFrame} className="outline-none" style={fill} />
        </span>
      )}
    </span>
  );
}

/** The key of the rendered still of a state in some colours, when there is one. */
export function stillKey(state: OrbState, primary: string, brand2: string): string | null {
  const key = `${state}-${primary.replace("#", "").toLowerCase()}-${brand2.replace("#", "").toLowerCase()}`;
  return ORB_STILLS.has(key) ? key : null;
}

/**
 * The still orb in the theme's colours, in the same box and with the same name as the live
 * one: a frame rendered from the live orb (public/orb/stills) when there is one for these
 * colours, else the vector orb.
 */
export function StillOrb({ state = "sleeping", size = 96, eyes = "soft", label, className, style, "aria-hidden": hidden }: OrbProps) {
  const { mode, preset, custom } = useTheme();
  const palette = custom ?? PRESETS[preset][mode];
  const key = eyes === "soft" ? stillKey(state, palette.primary, palette.brand2) : null;
  const [shown, setShown] = useState<string | null>(null);
  const a11y = label && !hidden ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  const ready = key !== null && shown === key;
  return (
    <div
      {...a11y}
      data-orb-state={state}
      data-orb-still={ready ? "image" : "vector"}
      className={className}
      style={{ position: "relative", display: "inline-block", width: size, height: size, flex: "none", lineHeight: 0, verticalAlign: "middle", ...style }}
    >
      {/* The vector orb holds the place until the picture is decoded. */}
      {!ready && <OrbFallback state={state} eyes={eyes} inks={resolvePalette([palette.primary, palette.brand2], DEFAULT_INKS)} />}
      {key && (
        // eslint-disable-next-line @next/next/no-img-element -- a fixed, pre-rendered asset; no optimiser needed
        <img
          key={key}
          src={`/orb/stills/${key}.webp`}
          alt=""
          width={ORB_STILL_SIZE}
          height={ORB_STILL_SIZE}
          decoding="async"
          draggable={false}
          ref={(img) => {
            // Already decoded (cache, or loaded before hydration): no load event will come.
            if (img?.complete && img.naturalWidth > 0 && shown !== key) setShown(key);
          }}
          onLoad={() => setShown(key)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: ready ? 1 : 0 }}
        />
      )}
    </div>
  );
}
