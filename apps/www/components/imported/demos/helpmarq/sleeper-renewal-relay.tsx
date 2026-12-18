"use client";

/**
 * Sleeper Renewal Relay demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SleeperRenewalRelay } from "@/registry/dahomey/helpmarq/sleeper-renewal-relay";

export default function SleeperRenewalRelayDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-sm flex-col gap-3">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / sleeper-renewal-relay</p>
        <SleeperRenewalRelay />
        <SleeperRenewalRelay
          title="Reindexing shard 4/12"
          description="Continuous crawl — one row swaps every 1.3s, never a full-row blink."
        />
      </div>
    </main>
  );
}
