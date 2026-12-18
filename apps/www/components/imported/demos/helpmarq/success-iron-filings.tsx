"use client";

/**
 * Success Iron Filings demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IronFilings } from "@/registry/dahomey/helpmarq/success-iron-filings";

export default function IronFilingsDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / success-iron-filings — confirm, and the field switches on
      </p>
      <IronFilings className="w-full max-w-md" />
    </div>
  );
}
