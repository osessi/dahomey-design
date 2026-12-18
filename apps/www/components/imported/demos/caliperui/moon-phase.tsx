"use client";

/**
 * Moon phase demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { MoonPhase } from "@/registry/dahomey/caliperui/moon-phase"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const MOON_BASE = Date.UTC(2026, 10, 24);

export function MoonPhaseDemo() {
  const [offset, setOffset] = useState(0);
  const date = new Date(MOON_BASE + offset * 86_400_000);
  return (
    <Panel title="Garden planner" context="Step through the month.">
      <div className="grid justify-items-center gap-1 py-2">
        <MoonPhase date={date} size={120} />
        <p className="text-sm text-muted-foreground">{date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setOffset((value) => value - 7)}>
          Week back
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setOffset((value) => value - 1)}>
          Day back
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setOffset((value) => value + 1)}>
          Day on
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setOffset((value) => value + 7)}>
          Week on
        </Button>
      </div>
    </Panel>
  );
}

export default MoonPhaseDemo;
