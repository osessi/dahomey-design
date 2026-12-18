"use client";

/**
 * Pin drop demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { PinDrop, type PinPoint } from "@/registry/dahomey/caliperui/pin-drop"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function PinDropDemo() {
  const [pin, setPin] = useState<PinPoint | null>(null);
  return (
    <Panel title="Meeting point" context="Click the lake to drop a pin." className="max-w-lg">
      <PinDrop pin={pin} onPinChange={setPin} label="Lake map" className="rounded-(--cl-radius-control)">
        <img src="/demo-media/photos/ganvie-lac.webp" alt="" className="aspect-[16/10] w-full object-cover" />
      </PinDrop>
      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span className="tabular-nums">{pin ? `${Math.round(pin.x)}% across, ${Math.round(pin.y)}% down` : "No pin yet"}</span>
        <Button variant="ghost" size="sm" disabled={!pin} onClick={() => setPin(null)}>
          Clear
        </Button>
      </div>
    </Panel>
  );
}

export default PinDropDemo;
