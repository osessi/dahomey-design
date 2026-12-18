"use client";

/*
 * History — REWIND. The clock turns back a notch and returns.
 *
 * The glyph is Phosphor's `clock-counter-clockwise` (MIT), regular weight, moved as one rigid object.
 */
import { ClockCounterClockwise } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const ClockCounterClockwiseIcon = gestureIcon(
  ClockCounterClockwise,
  { keyframes: { rotate: [0, -40, 8, 0] }, duration: 0.6 },
  "ClockCounterClockwiseIcon",
);
