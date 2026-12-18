"use client";

/**
 * Status icon demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { StatusIcon, type IssueStatus } from "@/registry/dahomey/caliperui/status-icon"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const ORDER: IssueStatus[] = ["backlog", "todo", "in-progress", "in-review", "done", "cancelled"];

export function StatusIconDemo() {
  const [issues, setIssues] = useState([
    { id: "CAL-212", title: "Billing page shows old plan name", status: "in-progress" as IssueStatus, progress: 0.4 },
    { id: "CAL-208", title: "Export usage as CSV", status: "in-review" as IssueStatus, progress: 0.75 },
    { id: "CAL-199", title: "Invite flow loses the role on retry", status: "todo" as IssueStatus, progress: 0.5 },
    { id: "CAL-187", title: "Dark mode chart gridlines", status: "done" as IssueStatus, progress: 1 },
    { id: "CAL-176", title: "Weekly digest email", status: "backlog" as IssueStatus, progress: 0.5 },
    { id: "CAL-160", title: "Legacy webhooks v1", status: "cancelled" as IssueStatus, progress: 0.5 },
  ]);
  return (
    <Panel title="Cycle 14" context="Press a status to move the issue along." className="max-w-lg">
      <ul className="grid">
        {issues.map((issue, index) => (
          <li key={issue.id} className="flex items-center gap-3 border-b border-border py-2.5 text-sm last:border-0">
            <button
              type="button"
              className="grid size-8 place-items-center rounded-full outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`Change status of ${issue.id}`}
              onClick={() =>
                setIssues((list) =>
                  list.map((item, i) => (i === index ? { ...item, status: ORDER[(ORDER.indexOf(item.status) + 1) % ORDER.length]! } : item)),
                )
              }
            >
              <StatusIcon status={issue.status} progress={issue.progress} />
            </button>
            <span className="w-16 font-mono text-xs text-muted-foreground">{issue.id}</span>
            <span className="min-w-0 flex-1 truncate">{issue.title}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default StatusIconDemo;
