"use client";

/**
 * Success Plumb Bob demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PlumbTrue } from "@/registry/dahomey/helpmarq/success-plumb-bob";

export default function PlumbTrueDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-xs">
        <p className="mb-4 text-center font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / success-plumb-bob
        </p>
        <PlumbTrue />
      </div>
    </main>
  );
}
