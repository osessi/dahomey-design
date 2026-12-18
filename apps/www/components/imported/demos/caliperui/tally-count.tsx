"use client";

/**
 * Tally count demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { TallyCount } from "@/registry/dahomey/caliperui/tally-count"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function TallyCountDemo() {
  const [count, setCount] = useState(13);
  return (
    <Panel title="Site safety" context="Days without an incident.">
      <TallyCount count={count} label="days without an incident" />
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <span className="flex-1 text-sm text-muted-foreground tabular-nums">{count} days</span>
        <Button variant="secondary" size="sm" onClick={() => setCount((value) => value + 1)}>
          Add a day
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setCount((value) => value + 5)}>
          Add 5
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
    </Panel>
  );
}

export default TallyCountDemo;
