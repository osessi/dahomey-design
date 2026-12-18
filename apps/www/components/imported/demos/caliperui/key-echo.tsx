"use client";

/**
 * Key echo demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { KeyEcho } from "@/registry/dahomey/caliperui/key-echo"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function KeyEchoDemo() {
  return (
    <Panel title="Keyboard tour" context="Click the area, then press keys or shortcuts.">
      <div tabIndex={0} className="relative grid h-56 justify-items-center rounded-(--cl-radius-control) border border-dashed border-(--cl-border-strong) pt-5 text-sm text-muted-foreground outline-none focus-visible:border-foreground">
        Try ⌘K, Shift+Enter or the arrow keys
        <KeyEcho scope="parent" className="absolute inset-x-0 bottom-4" />
      </div>
    </Panel>
  );
}

export default KeyEchoDemo;
