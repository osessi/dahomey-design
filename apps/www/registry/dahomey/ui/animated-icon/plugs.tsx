"use client";

/*
 * Plugs — PLUG IN. The two halves push together once and ease back.
 *
 * The glyph is Phosphor's `plugs` (MIT), regular weight, moved as one rigid object.
 */
import { Plugs } from "@phosphor-icons/react";
import { gestureIcon } from "@/components/dahomey/animated-icon/animated-icon";

export const PlugsIcon = gestureIcon(Plugs, { keyframes: { x: [0, 2.5, -1, 0], y: [0, -2.5, 1, 0] }, duration: 0.45 }, "PlugsIcon");
