"use client";

/**
 * Shimmer Sweep demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShimmerSweep from "@/registry/dahomey/smoothui/shimmer-sweep";

const ShimmerSweepDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <ShimmerSweep className="font-bold text-4xl tracking-tight">
      Motion is meaning.
    </ShimmerSweep>
    <ShimmerSweep className="text-lg text-muted-foreground" delay={400}>
      A subtle sweep across a clean headline.
    </ShimmerSweep>
  </div>
);

export default ShimmerSweepDemo;
