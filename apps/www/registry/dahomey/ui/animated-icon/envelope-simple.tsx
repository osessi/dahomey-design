"use client";

/*
 * Envelope — SEND. The letter lifts away to the top right and comes home.
 *
 * The glyph is Phosphor's `envelope-simple` (MIT), regular weight, moved as one rigid object.
 */
import { EnvelopeSimple } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const EnvelopeSimpleIcon = gestureIcon(
  EnvelopeSimple,
  { keyframes: { x: [0, 3, 0], y: [0, -3, 0], rotate: [0, -8, 0] }, duration: 0.5 },
  "EnvelopeSimpleIcon",
);
