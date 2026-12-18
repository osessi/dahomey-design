"use client";

/**
 * Push button demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight } from "lucide-react"
import { type ReactNode } from "react"
import { PushButton } from "@/registry/dahomey/caliperui/push-button"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function PushButtonDemo() {
  return (
    <Panel title="Lesson complete" context="12 new words · 4 minutes · no mistakes" className="max-w-sm">
      <div className="grid justify-items-center gap-1 rounded-(--cl-radius-surface) bg-muted py-6 text-center">
        <p className="text-4xl font-bold tabular-nums">+20</p>
        <p className="text-sm text-muted-foreground">points today</p>
      </div>
      <div className="grid gap-3">
        <PushButton variant="accent" size="lg">
          Continue <ArrowRight aria-hidden />
        </PushButton>
        <div className="grid grid-cols-2 gap-3">
          <PushButton variant="secondary">Review</PushButton>
          <PushButton>Share</PushButton>
        </div>
        <PushButton disabled size="sm">
          Next lesson unlocks tomorrow
        </PushButton>
      </div>
    </Panel>
  );
}

export default PushButtonDemo;
