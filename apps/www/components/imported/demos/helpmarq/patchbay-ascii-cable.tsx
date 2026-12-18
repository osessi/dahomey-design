"use client";

/**
 * Patchbay ASCII Cable demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AsciiPatchbay } from "@/registry/dahomey/helpmarq/patchbay-ascii-cable";

export default function AsciiPatchbayDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / patchbay-ascii-cable
      </p>

      <div className="inline-block rounded-[12px] border border-border bg-background p-6">
        <AsciiPatchbay />
      </div>

      <p className="max-w-md text-center text-xs text-muted-foreground">
        Drag from one jack to another to patch them — a pulse travels the
        cable once connected. Drag a patched jack away to unplug it.
      </p>
    </div>
  );
}
