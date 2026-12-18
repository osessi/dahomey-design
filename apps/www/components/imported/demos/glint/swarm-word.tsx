"use client";

/**
 * Swarm Word demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SwarmWord } from "@/registry/dahomey/glint/swarm-word";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <SwarmWord {...p} />
    </div>
  );
}
