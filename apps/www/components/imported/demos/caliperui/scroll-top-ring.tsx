"use client";

/**
 * Scroll top ring demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { ScrollTopRing } from "@/registry/dahomey/caliperui/scroll-top-ring"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function ScrollTopRingDemo() {
  return (
    <Panel title="Changelog" context="Scroll the panel; the button appears and fills." className="max-w-lg">
      <div className="h-80 overflow-y-auto rounded-(--cl-radius-control) border border-border bg-(--cl-surface)">
        <div className="grid gap-6 p-5">
          {["October 28", "October 21", "October 14", "October 7", "September 30", "September 23", "September 16"].map((week) => (
            <section key={week} className="grid gap-1.5">
              <h3 className="font-medium">Week of {week}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">Faster search across every workspace, clearer billing emails and a calmer notification centre that groups updates by project.</p>
              <p className="text-sm leading-relaxed text-muted-foreground">Fixed a sync delay on large boards and an export that skipped archived rows.</p>
            </section>
          ))}
        </div>
        <ScrollTopRing threshold={200} />
      </div>
    </Panel>
  );
}

export default ScrollTopRingDemo;
