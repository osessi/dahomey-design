"use client";

/*
 * Books — PULL A BOOK. The row tips from its foot and settles on the shelf.
 *
 * The glyph is Phosphor's `books` (MIT), regular weight, moved as one rigid object.
 */
import { Books } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const BooksIcon = gestureIcon(
  Books,
  { keyframes: { rotate: [0, -9, 0], x: [0, -1, 0] }, duration: 0.5, origin: [0.2, 1] },
  "BooksIcon",
);
