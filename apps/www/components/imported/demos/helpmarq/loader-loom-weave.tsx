"use client";

/**
 * Loader Loom Weave demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LoomShuttle } from "@/registry/dahomey/helpmarq/loader-loom-weave";

export default function LoomShuttleDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / loader-loom-weave — progress is cloth on the loom
      </p>
      <LoomShuttle className="w-full max-w-md" />
    </div>
  );
}
