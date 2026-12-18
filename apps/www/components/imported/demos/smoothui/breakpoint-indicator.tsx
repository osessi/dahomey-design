"use client";

/**
 * Breakpoint Indicator demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import BreakpointIndicator from "@/registry/dahomey/smoothui/breakpoint-indicator";

export default function BreakpointIndicatorDemo() {
  return (
    <div className="relative mx-auto h-52 w-full max-w-2xl">
      <BreakpointIndicator
        className="origin-top-left scale-[1.35]"
        enabled
        fixed={false}
        position="top-left"
        showRuler
      />
    </div>
  );
}
