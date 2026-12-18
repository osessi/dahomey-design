"use client";

/**
 * Gallery ASCII Gradient Orientation demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GalleryAsciiGradientOrientation } from "@/registry/dahomey/helpmarq/gallery-ascii-gradient-orientation";

export default function GalleryAsciiGradientOrientationDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / gallery-ascii-gradient-orientation
      </p>
      <div className="w-full max-w-2xl">
        <GalleryAsciiGradientOrientation tileCount={9} columns={3} />
      </div>
      <p className="max-w-md text-center text-xs text-muted-foreground">
        Every tile runs its own generative noise field and sketches only its
        strongest edges, keyed to the field&apos;s own gradient angle.
      </p>
    </div>
  );
}
