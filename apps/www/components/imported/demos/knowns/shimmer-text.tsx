"use client";

/**
 * Shimmer text demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShimmerText } from "@/registry/dahomey/knowns/text-animation/shimmer-text";

export default function Demo() {
  return (
    <div className="grid w-[420px] gap-4 text-sm">
      <ShimmerText pill text="Nouveau : la mémoire des agents →" />
      <div className="grid gap-2 rounded-xl bg-card p-4">
        <p className="text-muted-foreground line-through decoration-muted-foreground/50">Lecture de webhooks.ts</p>
        <ShimmerText text="Correction de la boucle de relance dans webhooks.ts" />
        <ShimmerText text="Relance des tests" variant="sweep" />
      </div>
    </div>
  );
}
