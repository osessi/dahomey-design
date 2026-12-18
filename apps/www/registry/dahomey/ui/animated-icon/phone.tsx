"use client";

/*
 * Phone — RING. The handset shakes on its centre, fading out like a ring.
 *
 * The glyph is Phosphor's `phone` (MIT), regular weight, moved as one rigid object.
 */
import { Phone } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const PhoneIcon = gestureIcon(
  Phone,
  { keyframes: { rotate: [0, -14, 12, -8, 6, 0] }, duration: 0.6, origin: [0.5, 0.6] },
  "PhoneIcon",
);
