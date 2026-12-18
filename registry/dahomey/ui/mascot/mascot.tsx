"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type HTMLAttributes } from "react";

import { attachMascot, type ViewHandle, type ViewProps } from "./stage";
import type { MascotCharacter, MascotMaterial, MascotMood } from "./types";

export type { MascotCharacter, MascotFace, MascotMaterial, MascotMood } from "./types";
export { MASCOT_MATERIALS, MASCOT_MOODS } from "./types";
export { renderMascotPng } from "./stage";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const hasMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
function subscribeReduced(onChange: () => void) {
  if (!hasMatchMedia()) return () => undefined;
  const q = window.matchMedia(REDUCED_MOTION);
  q.addEventListener?.("change", onChange);
  return () => q.removeEventListener?.("change", onChange);
}
const reducedNow = () => hasMatchMedia() && window.matchMedia(REDUCED_MOTION).matches;

/** A colour prop as the canvas reads it: `var(--token)` is looked up on `el`; "" when unreadable. */
export function mascotColor(value: string | undefined, el: Element): string {
  if (!value) return "";
  const token = /^var\((--[\w-]+)\)$/.exec(value.trim());
  const css = token ? getComputedStyle(el).getPropertyValue(token[1]!).trim() : value;
  if (!css) return "";
  try {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!ctx) return "";
    ctx.fillStyle = "rgba(1, 2, 3, 0)";
    ctx.fillStyle = css;
    if (ctx.fillStyle === "rgba(1, 2, 3, 0)") return "";
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a ? `rgb(${r}, ${g}, ${b})` : "";
  } catch {
    return "";
  }
}

export interface MascotProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** Who: a character from `components/dahomey/mascot/characters`. */
  character: MascotCharacter;
  /** What it is made of; the character's own material by default. */
  material?: MascotMaterial;
  mood?: MascotMood;
  /** Body colour: any CSS colour or `var(--token)`; the character's own colour by default. */
  color?: string;
  /** Second colour (muzzle, beak, shell, screen); the character's own by default. */
  second?: string;
  /** Width and height in CSS pixels; fills its box when absent. */
  size?: number;
  /** Petting, poking and flinging with the pointer. */
  interactive?: boolean;
  /** The eyes and head follow the pointer anywhere in the page. */
  followCursor?: boolean;
  /** Accessible name; without it the mascot is decorative. */
  label?: string;
}

/**
 * A living mascot drawn in real time by WebGL2: a ray-marched character with plush fur, clay,
 * glazed ceramic or felt, and ten moods. It follows the pointer, purrs when stroked, squishes
 * when poked and stretches when dragged. Every mascot on the page shares one WebGL context and
 * renders only on screen; under reduced motion it is one still frame of its mood.
 */
export function Mascot({
  character,
  material,
  mood = "idle",
  color,
  second,
  size,
  interactive = true,
  followCursor = true,
  label,
  className,
  style,
  ...rest
}: MascotProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ViewHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, () => false);
  const mat = material ?? character.material;

  const live = useRef({ color, second, character });
  useEffect(() => {
    live.current = { color, second, character };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host || failed) return;
    const colors: ViewProps["colors"] = () => ({
      base: mascotColor(live.current.color, host) || live.current.character.color,
      second: mascotColor(live.current.second, host) || live.current.character.second,
    });
    const h = attachMascot(
      canvas,
      { character, material: mat, mood, colors, interactive, followPointer: followCursor, reduced },
      () => setFailed(true),
    );
    handle.current = h;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => h.resize()) : null;
    ro?.observe(canvas);
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      host.setPointerCapture?.(e.pointerId);
      h.press(e);
    };
    const move = (e: PointerEvent) => h.drag(e);
    const up = () => h.release();
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
    return () => {
      ro?.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      h.detach();
      handle.current = null;
    };
    // Props travel through `update` below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  useEffect(() => {
    handle.current?.update({ character, material: mat, mood, interactive, followPointer: followCursor, reduced });
  }, [character, mat, mood, interactive, followCursor, reduced]);
  useEffect(() => {
    handle.current?.recolor();
  }, [color, second]);

  const box: CSSProperties = {
    position: "relative",
    display: "inline-block",
    flex: "none",
    lineHeight: 0,
    verticalAlign: "middle",
    touchAction: interactive ? "none" : undefined,
    userSelect: "none",
    cursor: interactive ? "grab" : undefined,
    ...(size ? { width: size, height: size } : {}),
    ...style,
  };
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  return (
    <div
      {...a11y}
      {...rest}
      ref={hostRef}
      data-mascot={character.slug}
      data-material={mat}
      data-mood={mood}
      data-failed={failed || undefined}
      className={className}
      style={box}
    >
      {!failed && <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />}
    </div>
  );
}
