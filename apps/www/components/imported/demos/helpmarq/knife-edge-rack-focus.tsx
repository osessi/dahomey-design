"use client";

/**
 * Knife Edge Rack Focus demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KnifeEdgeRackFocus } from "@/registry/dahomey/helpmarq/knife-edge-rack-focus";

export default function KnifeEdgeRackFocusDemo() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / knife-edge-rack-focus
      </p>
      <KnifeEdgeRackFocus />
      <p className="max-w-sm text-center font-mono text-[11px] tracking-widest text-muted-foreground">
        knife racks through focus, zones cross null at their own moment
      </p>
    </main>
  );
}
