"use client";

/**
 * Dot Morph Button demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import DotMorphButton from "@/registry/dahomey/smoothui/dot-morph-button";

export default function DotMorphButtonDemo() {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-6">
      <DotMorphButton label="Dot-Morph" />
    </div>
  );
}
