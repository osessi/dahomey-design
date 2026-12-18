"use client";

/**
 * Unit field demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { UnitField, type FieldUnit } from "@/registry/dahomey/caliperui/unit-field"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const weights: FieldUnit[] = [
  { value: "kg", label: "kg", factor: 1, decimals: 1 },
  { value: "lb", label: "lb", factor: 0.45359237, decimals: 1 },
];

const temperatures: FieldUnit[] = [
  { value: "c", label: "°C", factor: 1, decimals: 1 },
  { value: "f", label: "°F", factor: 5 / 9, offset: -32 * (5 / 9), decimals: 0 },
];

export function UnitFieldDemo() {
  return (
    <Panel title="Shipment" context="Switch units; the amount stays the same.">
      <UnitField label="Parcel weight" units={weights} defaultValue={12.5} />
      <UnitField label="Keep below" units={temperatures} defaultValue={8} />
    </Panel>
  );
}

export default UnitFieldDemo;
