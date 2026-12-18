"use client";

/**
 * Mudflow Levee Build demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MudflowLeveeBuild } from "@/registry/dahomey/helpmarq/mudflow-levee-build";

export default function MudflowLeveeBuildDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / mudflow-levee-build</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          the flow builds its own banks, narrows itself, and breaches sideways
        </p>
      </header>
      <div className="mx-auto max-w-2xl px-6 py-16">
        <MudflowLeveeBuild className="h-40 border border-border" />
      </div>
    </main>
  );
}
