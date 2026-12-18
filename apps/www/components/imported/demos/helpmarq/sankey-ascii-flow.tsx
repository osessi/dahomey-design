"use client";

/**
 * Sankey ASCII Flow demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AsciiSankeyFlow } from "@/registry/dahomey/helpmarq/sankey-ascii-flow";

export default function AsciiSankeyFlowDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / sankey-ascii-flow
      </p>

      <div className="inline-block rounded-[12px] border border-border bg-background p-6">
        <AsciiSankeyFlow />
      </div>

      <p className="max-w-md text-center text-xs text-muted-foreground">
        Click a node to isolate its upstream and downstream flow — the
        surviving bands re-weight to fill the space, not just dim the rest.
      </p>
    </div>
  );
}
