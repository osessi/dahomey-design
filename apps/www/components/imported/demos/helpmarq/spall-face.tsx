"use client";

/**
 * Spall Face demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SpallFace } from "@/registry/dahomey/helpmarq/spall-face";

export default function SpallFaceDemo() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0">
        <SpallFace />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
        <p className="rounded-md border border-border bg-surface-1/80 px-4 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
          ns-ui / spall-face — the face conveys upward-fresh, flakes lift, tip,
          and fall away every 1.3-2s, exposing fresh rock beneath
        </p>
      </div>
    </div>
  );
}
