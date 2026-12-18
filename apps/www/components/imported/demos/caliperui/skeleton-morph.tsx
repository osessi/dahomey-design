"use client";

/**
 * Skeleton morph demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState, type ReactNode } from "react"
import { Avatar } from "@/registry/dahomey/caliperui/avatar"
import { Button } from "@/registry/dahomey/caliperui/button"
import { SkeletonMorph } from "@/registry/dahomey/caliperui/skeleton-morph"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function SkeletonMorphDemo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1400);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <Panel title="Profile" context="Loads in place, block by block.">
      <SkeletonMorph loading={loading} className="grid gap-4">
        <div className="flex items-center gap-3">
          <span data-bone="round" className="inline-flex size-12 rounded-full">
            <Avatar name="Mariam Ouédraogo" className="size-12" />
          </span>
          <div className="grid gap-1">
            <span data-bone className="justify-self-start font-medium">
              {loading ? "Loading name" : "Mariam Ouédraogo"}
            </span>
            <span data-bone className="justify-self-start text-sm text-muted-foreground">
              {loading ? "Role and team" : "Design lead · Payments"}
            </span>
          </div>
        </div>
        <p data-bone className="text-sm leading-relaxed">
          {loading ? "A short biography goes here and runs onto a second line so the shape is right." : "Leads the checkout redesign. Previously built the card issuing flow and the merchant onboarding."}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[["Reviews", "48"], ["Shipped", "12"], ["Mentees", "3"]].map(([label, value]) => (
            <div key={label} data-bone className="grid gap-0.5 rounded-(--cl-radius-control) border border-border bg-(--cl-surface) p-3">
              <span className="text-lg font-semibold tabular-nums">{value}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </SkeletonMorph>
      <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => setLoading(true)} disabled={loading}>
        Reload
      </Button>
    </Panel>
  );
}

export default SkeletonMorphDemo;
