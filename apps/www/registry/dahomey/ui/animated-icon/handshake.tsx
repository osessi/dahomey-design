"use client";

/*
 * Handshake — SHAKE. The hands go up and down twice, smaller each time.
 *
 * The glyph is Phosphor's `handshake` (MIT), regular weight, moved as one rigid object.
 */
import { Handshake } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const HandshakeIcon = gestureIcon(
  Handshake,
  { keyframes: { y: [0, -2, 1.5, -1, 0], rotate: [0, -4, 3, -2, 0] }, duration: 0.55 },
  "HandshakeIcon",
);
