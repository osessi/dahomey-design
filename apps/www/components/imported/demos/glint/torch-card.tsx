"use client";

/**
 * Torch Card demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TorchCard } from "@/registry/dahomey/glint/torch-card";

export default function Demo(p: Record<string, unknown>) {
  return (
    <TorchCard {...p} className="w-80">
      <h3 className="text-lg font-semibold text-foreground">Spotlight</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        A soft light follows your cursor across the surface of this card.
      </p>
    </TorchCard>
  );
}
