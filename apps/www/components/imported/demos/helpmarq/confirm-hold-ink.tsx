"use client";

/**
 * Confirm Hold Ink demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { HoldToConfirm } from "@/registry/dahomey/helpmarq/confirm-hold-ink";

export default function HoldToConfirmDemo() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / confirm-hold-ink — press and hold
      </p>
      <HoldToConfirm
        key={resetKey}
        confirmedLabel="Deleted"
        onConfirm={() => setTimeout(() => setResetKey((k) => k + 1), 1500)}
      >
        Hold to delete
      </HoldToConfirm>
    </div>
  );
}
