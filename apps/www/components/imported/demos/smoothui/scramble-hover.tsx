"use client";

/**
 * Scramble Hover demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ScrambleHover from "@/registry/dahomey/smoothui/scramble-hover";

export default function ScrambleHoverDemo() {
  return (
    <div className="font-medium text-4xl tracking-tight">
      <ScrambleHover duration={800} speed={50}>
        SmoothUI
      </ScrambleHover>
    </div>
  );
}
