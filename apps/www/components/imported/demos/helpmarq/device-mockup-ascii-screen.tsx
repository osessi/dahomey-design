"use client";

/**
 * Device Mockup ASCII Screen demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DeviceMockupAsciiScreen } from "@/registry/dahomey/helpmarq/device-mockup-ascii-screen";

export default function DeviceMockupAsciiScreenDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / device-mockup-ascii-screen
      </p>
      <DeviceMockupAsciiScreen />
      <p className="max-w-md text-center text-xs text-muted-foreground">
        The screen is a live ASCII raster with a scanline sweep. Drag the
        handle (or use arrow keys) to tilt the frame — the raster resamples
        to match.
      </p>
    </div>
  );
}
