"use client";

/*
 * The hover controller shared by every animated icon.
 *
 * One animation controller per icon, so every moving part of the glyph answers one source of
 * truth. Pointer enter/leave and focus/blur are wired the same way, so keyboard users see the
 * same gesture. Touch never fires hover, which is why every icon also exposes an imperative
 * `start` / `stop` through its ref.
 *
 * An icon plays its gesture ONCE per hover and rests: a navigation icon fires dozens of times a
 * day next to real work, and the fiftieth hover must still be welcome. Under
 * prefers-reduced-motion nothing moves at all.
 *
 * Adapted from Iconimate's `use-hover.ts` (github.com/smammar100/Iconimate),
 * MIT License, Copyright (c) 2026 Muhammad Ammar.
 */
import { useAnimation, useReducedMotion } from "motion/react";
import { type DOMAttributes, useCallback, useEffect, useRef } from "react";

export interface IconMotionController {
  /** The controller the glyph's motion elements are bound to. */
  readonly controls: ReturnType<typeof useAnimation>;
  /** False when the visitor prefers reduced motion: the icon then stays still. */
  readonly motionAllowed: boolean;
  /** Plays the "animate" variant once, then rests. */
  readonly start: () => void;
  /** Glides back to the "normal" variant. */
  readonly stop: () => void;
  /** Spread onto the element that should trigger the gesture (pointer and keyboard). */
  readonly bind: Pick<DOMAttributes<Element>, "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur">;
}

export function useIconMotion(): IconMotionController {
  const controls = useAnimation();
  const motionAllowed = !(useReducedMotion() ?? false);
  const playing = useRef(false);
  const mounted = useRef(false);

  const start = useCallback(() => {
    if (!motionAllowed || playing.current || !mounted.current) return;
    playing.current = true;
    void controls.start("animate").then(() => {
      // Every gesture ends where it starts, so snapping to rest is invisible and lets the next
      // hover replay the gesture instead of resolving instantly.
      if (playing.current && mounted.current) controls.set("normal");
      playing.current = false;
    });
  }, [controls, motionAllowed]);

  const stop = useCallback(() => {
    playing.current = false;
    if (mounted.current) void controls.start("normal");
  }, [controls]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      playing.current = false;
    };
  }, []);

  return {
    controls,
    motionAllowed,
    start,
    stop,
    bind: { onMouseEnter: start, onMouseLeave: stop, onFocus: start, onBlur: stop },
  };
}
