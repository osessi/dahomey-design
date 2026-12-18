"use client";

/**
 * Boop demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowRight, Bell, Heart, Settings } from "lucide-react"
import { type ReactNode } from "react"
import { Boop } from "@/registry/dahomey/caliperui/boop"
import { Button } from "@/registry/dahomey/caliperui/button"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function BoopDemo() {
  return (
    <Panel title="Workspace" context="Hover or tab to each button: the icon gets a nudge, then settles." className="max-w-md">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary">
          <Boop rotate={18} timing={150}>
            <Bell aria-hidden className="size-4" />
          </Boop>
          Notify me
        </Button>
        <Button variant="secondary">
          <Boop rotate={60} timing={220}>
            <Settings aria-hidden className="size-4" />
          </Boop>
          Settings
        </Button>
        <Button variant="secondary">
          <Boop scale={1.25} timing={140}>
            <Heart aria-hidden className="size-4" />
          </Boop>
          Save
        </Button>
        <Button>
          Continue
          <Boop x={4} timing={160}>
            <ArrowRight aria-hidden className="size-4" />
          </Boop>
        </Button>
      </div>
    </Panel>
  );
}

export default BoopDemo;
