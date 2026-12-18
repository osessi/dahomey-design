"use client";

/**
 * Per Word Crossfade demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PerWordCrossfade from "@/registry/dahomey/smoothui/per-word-crossfade";

export default function PerWordCrossfadeDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <PerWordCrossfade className="font-allo-display font-semibold text-3xl tracking-tight sm:text-5xl">
        Good things take time.
      </PerWordCrossfade>
    </div>
  );
}
