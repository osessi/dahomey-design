"use client";

/**
 * Button Glass demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlassButton } from "@/registry/dahomey/helpmarq/button-glass";

export default function GlassButtonDemo() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* dot grid + ambient light orbs so the glass has something to refract */}
      <div
        aria-hidden
        className="absolute inset-0 [background-image:radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      {/* neutral orb behind the button so the glass visibly blurs it
          (accent is interaction-only per design DNA, not scenery) */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-[60%] -translate-y-[55%] animate-[pulse_5s_ease-in-out_infinite] rounded-full bg-foreground/10 blur-2xl motion-reduce:animate-none"
      />
      <GlassButton>Get started</GlassButton>
    </div>
  );
}
