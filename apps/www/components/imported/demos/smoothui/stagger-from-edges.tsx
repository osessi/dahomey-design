"use client";

/**
 * Stagger From Edges demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import StaggerFromEdges from "@/registry/dahomey/smoothui/stagger-from-edges";

export default function StaggerFromEdgesDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <StaggerFromEdges className="font-allo-display font-semibold text-4xl tracking-tight">
        Meet in the middle.
      </StaggerFromEdges>
    </div>
  );
}
