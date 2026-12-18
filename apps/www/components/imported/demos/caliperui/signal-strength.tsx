"use client";

/**
 * Signal strength demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/dahomey/caliperui/button"
import { SignalStrength } from "@/registry/dahomey/caliperui/signal-strength"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function SignalStrengthDemo() {
  const [level, setLevel] = useState(3);
  return (
    <Panel title="Call quality" context="Bars rise and fall with the connection.">
      <ul className="grid gap-3 text-sm">
        {[
          ["Mariam Ouédraogo", <SignalStrength key="a" level={level} />],
          ["Didier Padonou", <SignalStrength key="b" level={1} />],
          ["Cotonou room", <SignalStrength key="c" level={0} status="searching" />],
          ["Kofi Mensah", <SignalStrength key="d" level={0} status="offline" />],
        ].map(([name, signal]) => (
          <li key={String(name)} className="flex items-center justify-between gap-3">
            <span>{name}</span>
            {signal}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((value) => (
          <Button key={value} size="sm" variant={value === level ? "default" : "secondary"} onClick={() => setLevel(value)}>
            {value} {value === 1 ? "bar" : "bars"}
          </Button>
        ))}
      </div>
    </Panel>
  );
}

export default SignalStrengthDemo;
