"use client";

/*
 * Target — HIT. The target takes the impact from the bottom left and settles.
 *
 * The glyph is Phosphor's `target` (MIT), regular weight, moved as one rigid object.
 */
import { Target } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const TargetIcon = gestureIcon(
  Target,
  { keyframes: { x: [0, 2, -1, 0], y: [0, -2, 1, 0], rotate: [0, 8, -3, 0] }, duration: 0.45 },
  "TargetIcon",
);
