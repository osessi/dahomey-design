"use client";

/**
 * Draggable Letters demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DraggableLetters } from "@/registry/dahomey/uibrik/draggable-letters/draggable-letters";

export default function Preview() {
  return (
    <>
    <DraggableLetters
      play={0}
      text="Pull me apart"
      falloff={0.5}
      settleDuration={0.45}
      bounce={0.15}
    />
    </>
  );
}
