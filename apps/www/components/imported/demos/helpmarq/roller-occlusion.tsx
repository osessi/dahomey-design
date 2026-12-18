"use client";

/**
 * Roller Occlusion demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RollerOcclusion } from "@/registry/dahomey/helpmarq/roller-occlusion";

export default function RollerOcclusionDemo() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / roller-occlusion
      </p>

      <div
        data-roller-hero
        className="flex w-full max-w-md flex-col gap-5 rounded-xl border border-border bg-surface-1 p-6"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground">Syncing embeddings</p>
          <p className="font-mono text-[11px] text-muted-foreground">3 workers · continuous</p>
        </div>

        <div className="h-40 w-full">
          <RollerOcclusion label="Embedding sync pump active" />
        </div>

        <p className="font-mono text-[11px] text-muted-foreground">
          hover the tube — the rotor spins up while you do
        </p>
      </div>

      <div className="flex w-full max-w-md flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          card scale, borderless
        </p>
        <div className="h-24 w-full">
          <RollerOcclusion label="Ingest pipeline running" className="border-transparent bg-transparent" />
        </div>
      </div>
    </main>
  );
}
