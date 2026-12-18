"use client";

/**
 * Background Truchet Weave demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TruchetWeave } from "@/registry/dahomey/helpmarq/background-truchet-weave";

export default function TruchetWeaveDemo() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0">
        <TruchetWeave />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
        <p className="rounded-md border border-border bg-surface-1/80 px-4 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
          ns-ui / background-truchet-weave — tile orientation is the sign of the
          field; the pointer bends it and the seams re-route
        </p>
      </div>
    </div>
  );
}
