"use client";

/*
 * Click — PRESS. The pointer dips into the page and lifts.
 *
 * The glyph is Phosphor's `cursor-click` (MIT), regular weight, moved as one rigid object.
 */
import { CursorClick } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const CursorClickIcon = gestureIcon(
  CursorClick,
  { keyframes: { x: [0, 1.5, 0], y: [0, 1.5, 0], rotate: [0, -6, 0] }, duration: 0.4 },
  "CursorClickIcon",
);
