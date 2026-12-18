"use client";

/**
 * Soft Blur In demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SoftBlurIn from "@/registry/dahomey/smoothui/soft-blur-in";

export default function SoftBlurInDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <SoftBlurIn className="font-allo-display font-semibold text-5xl tracking-tight">
        Out of focus.
      </SoftBlurIn>
    </div>
  );
}
