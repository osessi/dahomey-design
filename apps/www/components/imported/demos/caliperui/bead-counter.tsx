"use client";

/**
 * Bead counter demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { BeadCounter } from "@/registry/dahomey/caliperui/bead-counter"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function BeadCounterDemo() {
  const [guests, setGuests] = useState(3);
  return (
    <Panel title="Table for" context="Press a bead to move it, or use the arrow keys.">
      <div className="grid justify-items-start gap-3">
        <BeadCounter value={guests} onValueChange={setGuests} max={8} label="Guests" />
      </div>
      <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
        <span className="text-muted-foreground">Reserving for</span>
        <span className="font-medium tabular-nums">{guests === 0 ? "no one yet" : guests === 1 ? "1 guest" : `${guests} guests`}</span>
      </div>
    </Panel>
  );
}

export default BeadCounterDemo;
