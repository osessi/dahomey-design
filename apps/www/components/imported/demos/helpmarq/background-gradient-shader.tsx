"use client";

/**
 * Background Gradient Shader demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChromaTide } from "@/registry/dahomey/helpmarq/background-gradient-shader";

// Full-viewport background. Purely ambient — no rAF-only-on-hover gating —
// so the card demonstrates itself with no synthetic input.
export default function ChromaTideDemo() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      <div data-background-gradient-shader-stage className="absolute inset-0">
        <ChromaTide />
      </div>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-background/30 px-8 py-6 backdrop-blur-md">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-background/80">
            ns-ui / background-gradient-shader
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-background">A slow current of color</h1>
        </div>
      </div>
    </div>
  );
}
