"use client";

/**
 * Perspective Text 3d demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PerspectiveText3D from "@/registry/dahomey/smoothui/perspective-text-3d";

export default function PerspectiveText3DDemo() {
  return (
    <div className="grid min-h-48 w-full place-items-center px-4">
      <PerspectiveText3D
        className="text-center font-bold text-4xl leading-tight"
        depth={36}
        driver="pointer"
        split="lines"
        text={"Depth on\nevery line"}
      />
    </div>
  );
}
