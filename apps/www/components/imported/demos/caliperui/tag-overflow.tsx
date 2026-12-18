"use client";

/**
 * Tag overflow demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { TagOverflow } from "@/registry/dahomey/caliperui/tag-overflow"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function TagOverflowDemo() {
  return (
    <Panel title="Accounts" context="Extra tags fold into a count.">
      <ul className="grid gap-4 text-sm">
        <li className="grid gap-2">
          <span className="font-medium">Nokoué Trading</span>
          <TagOverflow label="Nokoué tags" tags={[{ label: "Enterprise", tone: "violet" }, { label: "EU", tone: "blue" }, { label: "Renewal Q1", tone: "amber" }, "SSO", "Priority support", "Annual", "Security review"]} />
        </li>
        <li className="grid gap-2">
          <span className="font-medium">Lagune & Co</span>
          <TagOverflow label="Lagune tags" max={2} tags={[{ label: "Startup", tone: "green" }, "Monthly", "Trial ended", "Referral"]} />
        </li>
      </ul>
    </Panel>
  );
}

export default TagOverflowDemo;
