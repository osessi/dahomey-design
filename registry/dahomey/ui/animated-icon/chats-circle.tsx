"use client";

/*
 * Chats — A REPLY ARRIVES. The bubbles lift and tip toward the reader.
 *
 * The glyph is Phosphor's `chats-circle` (MIT), regular weight, moved as one rigid object.
 */
import { ChatsCircle } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const ChatsCircleIcon = gestureIcon(
  ChatsCircle,
  { keyframes: { y: [0, -2.5, 0], rotate: [0, -8, 0] }, duration: 0.5, origin: [0.3, 0.9] },
  "ChatsCircleIcon",
);
