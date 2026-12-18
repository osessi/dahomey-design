"use client";

/**
 * Battery meter demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { BatteryMeter } from "@/registry/dahomey/caliperui/battery-meter"
import { Button } from "@/registry/dahomey/caliperui/button"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function BatteryMeterDemo() {
  const [level, setLevel] = useState(64);
  const [charging, setCharging] = useState(false);
  return (
    <Panel title="Devices" context="Colour appears only when a battery is low.">
      <div className="grid gap-3 text-sm">
        {[
          ["Front door sensor", 9, false],
          ["Garage remote", 18, false],
          ["Hallway camera", 100, true],
        ].map(([name, value, on]) => (
          <div key={String(name)} className="flex items-center justify-between gap-3">
            <span>{name}</span>
            <BatteryMeter level={Number(value)} charging={Boolean(on)} label={String(name)} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <BatteryMeter level={level} charging={charging} label="Test battery" />
        <span className="flex-1" />
        <Button variant="secondary" size="sm" onClick={() => setLevel((value) => Math.max(0, value - 12))}>
          Drain
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setLevel((value) => Math.min(100, value + 12))}>
          Charge
        </Button>
        <Button variant={charging ? "default" : "secondary"} size="sm" aria-pressed={charging} onClick={() => setCharging((value) => !value)}>
          Plugged in
        </Button>
      </div>
    </Panel>
  );
}

export default BatteryMeterDemo;
