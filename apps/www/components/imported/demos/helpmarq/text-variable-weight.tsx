"use client";

/**
 * Text Variable Weight demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DynamicWeightText } from "@/registry/dahomey/helpmarq/text-variable-weight";

export default function DynamicWeightTextDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / text-variable-weight — move the cursor across
      </p>
      <DynamicWeightText
        text="Weight follows you"
        className="text-6xl tracking-tight"
      />
    </div>
  );
}
