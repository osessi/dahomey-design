"use client";

/**
 * Cycling placeholder demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Search } from "lucide-react"
import { type ReactNode } from "react"
import { CyclingPlaceholder } from "@/registry/dahomey/caliperui/cycling-placeholder"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function CyclingPlaceholderDemo() {
  return (
    <Panel title="Search" context="The examples change until you start typing.">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <CyclingPlaceholder aria-label="Search" prefix="Search" examples={["overdue invoices", "Mariam's last comment", "deploys this week", "refunds over $500"]} className="[&_input]:pl-9 [&_[data-slot=cp-hint]]:left-9" />
      </div>
    </Panel>
  );
}

export default CyclingPlaceholderDemo;
