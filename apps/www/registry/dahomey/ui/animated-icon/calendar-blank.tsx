"use client";

/*
 * Calendar — TURN THE PAGE. The page lifts from its binding and falls back.
 *
 * The glyph is Phosphor's `calendar-blank` (MIT), regular weight, moved as one rigid object.
 */
import { CalendarBlank } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const CalendarBlankIcon = gestureIcon(
  CalendarBlank,
  { keyframes: { rotate: [0, -10, 4, 0], y: [0, -2, 0, 0] }, duration: 0.5, origin: [0.5, 0.1] },
  "CalendarBlankIcon",
);
