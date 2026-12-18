"use client";

/**
 * Focus Blur Resolve demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import FocusBlurResolve from "@/registry/dahomey/smoothui/focus-blur-resolve";

export default function FocusBlurResolveDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <FocusBlurResolve className="font-allo-display font-semibold text-4xl tracking-tight">
        The coast is clear.
      </FocusBlurResolve>
    </div>
  );
}
