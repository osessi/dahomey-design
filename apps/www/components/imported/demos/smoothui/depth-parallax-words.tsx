"use client";

/**
 * Depth Parallax Words demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import DepthParallaxWords from "@/registry/dahomey/smoothui/depth-parallax-words";

export default function DepthParallaxWordsDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <DepthParallaxWords className="font-allo-display font-semibold text-4xl tracking-tight">
        Beyond the horizon.
      </DepthParallaxWords>
    </div>
  );
}
