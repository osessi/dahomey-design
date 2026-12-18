"use client";

/*
 * Strategy — DRAW THE PLAY. The board tilts as if a stroke were chalked across it.
 *
 * The glyph is Phosphor's `strategy` (MIT), regular weight, moved as one rigid object.
 */
import { Strategy } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const StrategyIcon = gestureIcon(
  Strategy,
  { keyframes: { rotate: [0, -12, 6, 0], y: [0, -1.5, 0, 0] }, duration: 0.55 },
  "StrategyIcon",
);
