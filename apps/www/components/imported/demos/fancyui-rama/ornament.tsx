"use client";

/**
 * Boule de verre suspendue qui se balance demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Ornament } from "@/registry/dahomey/fancyui-rama/ornament/Ornament";

export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-start justify-center">
      <Ornament />
    </div>
  );
}
