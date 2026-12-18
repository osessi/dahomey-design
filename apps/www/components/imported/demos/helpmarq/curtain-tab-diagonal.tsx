"use client";

/**
 * Curtain Tab Diagonal demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CurtainTabDiagonal } from "@/registry/dahomey/helpmarq/curtain-tab-diagonal";

export default function CurtainTabDiagonalDemo() {
  return (
    <main className="relative h-screen w-full overflow-hidden bg-background">
      {/* the destination route the curtain is blocking — a real page mock,
          not a placeholder, so hauling the tab open reveals something */}
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
          ns-ui / curtain-tab-diagonal
        </p>
        <h1 className="max-w-lg text-3xl font-medium text-foreground sm:text-4xl">
          The route behind the curtain
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Hauling the tab line open reveals this page — click "Skip curtain" to haul it early.
        </p>
      </div>
      <CurtainTabDiagonal />
    </main>
  );
}
