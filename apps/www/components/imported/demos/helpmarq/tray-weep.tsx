"use client";

/**
 * Tray Weep demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TrayWeep } from "@/registry/dahomey/helpmarq/tray-weep";

// A section-divider band between two ordinary content blocks — the product
// surface this replaces. Purely ambient, no synthetic input required.
export default function TrayWeepDemo() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <section className="flex flex-1 items-center justify-center px-6 py-16">
        <p className="max-w-md text-center font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ns-ui / tray-weep
        </p>
      </section>

      <div data-tray-weep-stage className="relative h-[420px] w-full overflow-hidden">
        <TrayWeep />
      </div>

      <section className="flex flex-1 items-center justify-center px-6 py-16">
        <p className="max-w-md text-center text-sm text-muted-foreground">
          A stack of trays froths continuously as vapor bubbles through submerged caps, liquid
          creeping toward the weir and spilling down a tray, while any cap running short on vapor
          weeps liquid back down through itself. Hover a band to dwell the vapor there.
        </p>
      </section>
    </div>
  );
}
