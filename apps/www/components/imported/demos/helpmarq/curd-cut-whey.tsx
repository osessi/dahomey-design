"use client";

/**
 * Curd Cut Whey demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CurdCutWhey } from "@/registry/dahomey/helpmarq/curd-cut-whey";

export default function CurdCutWheyDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / curd-cut-whey
        </p>
        <CurdCutWhey />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          cubes cut, shrink unevenly and jostle on a stir beat, then recombine into a fresh batch
        </p>
      </div>
    </main>
  );
}
