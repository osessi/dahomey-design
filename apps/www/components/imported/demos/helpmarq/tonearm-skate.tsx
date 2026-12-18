"use client";

/**
 * Tonearm Skate demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TonearmSkate } from "@/registry/dahomey/helpmarq/tonearm-skate";

export default function TonearmSkateDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / tonearm-skate
        </p>
        <TonearmSkate />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          the arm sweeps the disc over one 48s side, the error needle centers at each
          null and drifts off it everywhere else
        </p>
      </div>
    </main>
  );
}
