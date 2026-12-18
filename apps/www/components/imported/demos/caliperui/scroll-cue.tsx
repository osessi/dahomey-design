"use client";

/**
 * Scroll cue demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { ScrollCue } from "@/registry/dahomey/caliperui/scroll-cue"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function ScrollCueDemo() {
  return (
    <Panel title="Page start" context="Scroll inside the frame; the cue leaves." className="max-w-md">
      <div className="h-64 overflow-y-auto rounded-(--cl-radius-control) border border-border bg-(--cl-surface)">
        <div className="grid h-64 content-center justify-items-center gap-3 px-6 text-center">
          <p className="text-2xl font-semibold">Quiet tools for loud days</p>
          <p className="text-sm text-muted-foreground">More below.</p>
          <ScrollCue target="#scroll-cue-next" />
        </div>
        <div id="scroll-cue-next" className="grid h-64 content-center gap-2 bg-muted px-6">
          <p className="font-medium">The next section</p>
          <p className="text-sm text-muted-foreground">The cue has gone and cannot be tabbed to.</p>
        </div>
      </div>
    </Panel>
  );
}

export default ScrollCueDemo;
