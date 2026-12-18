"use client";

/**
 * Diff text demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { DiffText } from "@/registry/dahomey/caliperui/diff-text"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const drafts = [
  "Thanks for reaching out about the late invoice. We have looked into it and the payment failed because the card on file expired last month.",
  "Thanks for flagging the late invoice. The payment failed because the card on file expired last month.",
  "Thanks for flagging the invoice: the card on file expired, so the payment failed.",
];

export function DiffTextDemo() {
  const [step, setStep] = useState(0);
  return (
    <Panel title="Reply draft" context="Each rewrite plays out in place, then settles." className="max-w-lg">
      <p className="leading-relaxed">
        <DiffText value={drafts[step]} />
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setStep((step + 1) % drafts.length)}>
          {step === drafts.length - 1 ? "Back to the original" : "Make it shorter"}
        </Button>
      </div>
      <div className="grid gap-1.5 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">Review mode keeps the marks</p>
        <p className="text-sm leading-relaxed">
          <DiffText keep previous={drafts[0]} value={drafts[1]} />
        </p>
      </div>
    </Panel>
  );
}

export default DiffTextDemo;
