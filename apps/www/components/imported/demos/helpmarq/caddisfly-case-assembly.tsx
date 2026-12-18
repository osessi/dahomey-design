"use client";

/**
 * Caddisfly Case Assembly demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CaddisflyCaseAssembly } from "@/registry/dahomey/helpmarq/caddisfly-case-assembly";

export default function CaddisflyCaseAssemblyDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / caddisfly-case-assembly
        </p>
        <CaddisflyCaseAssembly />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          grains drift to the rim, snap-cement or bounce off, and the case spirals outward course
          by course
        </p>
      </div>
    </main>
  );
}
