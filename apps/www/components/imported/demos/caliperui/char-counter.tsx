"use client";

/**
 * Char counter demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { CharCounter } from "@/registry/dahomey/caliperui/char-counter"
import { Textarea } from "@/registry/dahomey/caliperui/textarea"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function CharCounterDemo() {
  const [text, setText] = useState("Shipping a small thing every week.");
  const max = 60;
  return (
    <Panel title="Profile bio" context="Type past the limit.">
      <Textarea aria-label="Bio" aria-describedby="bio-count" value={text} onChange={(event) => setText(event.target.value)} className="border border-border" />
      <div className="flex justify-end">
        <CharCounter id="bio-count" length={text.length} max={max} />
      </div>
    </Panel>
  );
}

export default CharCounterDemo;
