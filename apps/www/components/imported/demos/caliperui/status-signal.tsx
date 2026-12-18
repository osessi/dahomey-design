"use client";

/**
 * Status signal demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { SegmentedControl } from "@/registry/dahomey/caliperui/segmented-control"
import { StatusSignal, type SignalState } from "@/registry/dahomey/caliperui/status-signal"

const signalStates: SignalState[] = ["ok", "warn", "fail", "running", "idle"];

export function StatusSignalDemo() {
  const [state, setState] = useState<SignalState>("ok");
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-8">
      <StatusSignal state={state} />
      <SegmentedControl
        label="State"
        value={state}
        onValueChange={(next) => setState(next as SignalState)}
        options={[
          { value: "ok", label: "Healthy" },
          { value: "warn", label: "Degraded" },
          { value: "fail", label: "Down" },
          { value: "running", label: "Running" },
          { value: "idle", label: "Idle" },
        ]}
      />
      <div className="grid gap-2 border-t border-border pt-6">
        {signalStates.map((item) => (
          <StatusSignal key={item} state={item} />
        ))}
      </div>
    </div>
  );
}

export default StatusSignalDemo;
