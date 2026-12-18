"use client";

/**
 * Gesture hint demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { GestureHint } from "@/registry/dahomey/caliperui/gesture-hint"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function GestureHintDemo() {
  const [kind, setKind] = useState<"tap" | "swipe-left" | "swipe-up" | "drag">("swipe-left");
  const [round, setRound] = useState(0);
  return (
    <Panel title="Inbox row" context="The hint leaves when you touch the row.">
      <div className="relative grid h-44 content-start gap-1 overflow-hidden rounded-(--cl-radius-control) bg-muted px-4 pt-4">
        <p className="text-sm font-medium">Invoice 2041 is ready</p>
        <p className="text-sm text-muted-foreground">Forma, due on the 24th</p>
        <GestureHint key={`${kind}-${round}`} gesture={kind} plays={4} label={{ tap: "Tap to open", "swipe-left": "Swipe to archive", "swipe-up": "Swipe up for details", drag: "Drag to reorder" }[kind]} className="bg-[color-mix(in_oklab,var(--muted)_70%,transparent)]" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Gesture">
        {(["tap", "swipe-left", "swipe-up", "drag"] as const).map((item) => (
          <Button
            key={item}
            variant={kind === item ? "default" : "secondary"}
            size="sm"
            aria-pressed={kind === item}
            onClick={() => {
              setKind(item);
              setRound((value) => value + 1);
            }}
          >
            {item.replace("-", " ")}
          </Button>
        ))}
      </div>
    </Panel>
  );
}

export default GestureHintDemo;
