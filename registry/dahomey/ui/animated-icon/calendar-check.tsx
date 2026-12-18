"use client";

/*
 * Booked — CONFIRM. The calendar hops once, as if stamped.
 *
 * The glyph is Phosphor's `calendar-check` (MIT), regular weight, moved as one rigid object.
 */
import { CalendarCheck } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const CalendarCheckIcon = gestureIcon(
  CalendarCheck,
  { keyframes: { y: [0, -3, 0.5, 0], rotate: [0, -6, 2, 0] }, duration: 0.5, origin: [0.5, 0.9] },
  "CalendarCheckIcon",
);
