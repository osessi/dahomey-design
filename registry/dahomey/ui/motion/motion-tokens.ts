/**
 * Dahomey motion tokens: one vocabulary of durations, curves and springs for every
 * animated element, so a whole interface moves as if one team built it.
 * Pure data, importable from server and client components alike.
 *
 * Grammar:
 *   hover, press            120–200 ms
 *   state change            200–240 ms
 *   panel, dialog, route    240–420 ms
 *   entrance, reveal        500–800 ms
 * Motion is quick, physical and reversible: no gratuitous bounce, no permanent pulse.
 *
 * Curves and springs adapted from Iconimate's motion tokens (github.com/smammar100/Iconimate),
 * MIT License, Copyright (c) 2026 Muhammad Ammar.
 */
import type { Transition } from "motion/react";

export type Bezier = [number, number, number, number];

/** Durations, in seconds. */
export const DURATION = {
  instant: 0.12,
  fast: 0.2,
  state: 0.24,
  base: 0.32,
  page: 0.42,
  slow: 0.6,
  reveal: 0.8,
} as const;

/** Cubic-bezier curves. */
export const EASE = {
  /** Decelerates to rest with a long tail: things arriving, opening, landing. */
  arrive: [0.16, 1, 0.3, 1] as Bezier,
  /** Gentle standard glide: hover-out, settling back. */
  return: [0.4, 0, 0.2, 1] as Bezier,
  /** Confident in and out, for travels: slides, sweeps, rolls. */
  sweep: [0.65, 0, 0.35, 1] as Bezier,
  /** Accelerates away: things leaving. */
  exit: [0.7, 0, 0.84, 0] as Bezier,
} as const;

/** The same curves as CSS timing functions, for `transition` and `animation`. */
export const CSS_EASE = {
  arrive: "cubic-bezier(0.16, 1, 0.3, 1)",
  return: "cubic-bezier(0.4, 0, 0.2, 1)",
  sweep: "cubic-bezier(0.65, 0, 0.35, 1)",
  exit: "cubic-bezier(0.7, 0, 0.84, 0)",
} as const;

/** Springs. Rigid objects never spring: keep these for things with mass. */
export const SPRING = {
  /** Quick pop with a little overshoot: taps, selections, badges. */
  pop: { type: "spring", stiffness: 520, damping: 17, mass: 0.7 },
  /** Settles with visible mass: a card or a marker coming to rest. */
  settle: { type: "spring", stiffness: 180, damping: 20, mass: 1 },
  /** Follows a target closely without lag: cursors, markers that track the pointer. */
  follow: { type: "spring", stiffness: 700, damping: 48, mass: 0.5 },
  /** Elastic pull toward the pointer, then a soft return: magnetic elements. */
  magnet: { type: "spring", stiffness: 240, damping: 16, mass: 0.6 },
} as const satisfies Record<string, Transition>;

/** Travel distances, in pixels. */
export const DISTANCE = { sm: 6, md: 14, lg: 28 } as const;

/** Delay of the item at `index` in a staggered cascade, in seconds. */
export function staged(index: number, step = 0.06, max = 0.6): number {
  return Math.min(Math.max(0, index) * step, max);
}

/** The standard entrance: arrive curve, reveal duration. */
export const ENTER: Transition = { duration: DURATION.reveal, ease: EASE.arrive };
/** The standard exit: shorter, accelerating away. */
export const LEAVE: Transition = { duration: DURATION.fast, ease: EASE.exit };
