"use client";

/**
 * Balance meter demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { BalanceMeter } from "@/registry/dahomey/caliperui/balance-meter"
import { Button } from "@/registry/dahomey/caliperui/button"
import { Slider } from "@/registry/dahomey/caliperui/slider"

export function BalanceMeterDemo() {
  const [tilt, setTilt] = useState(4.2);
  return (
    <div className="grid w-full max-w-xs gap-8">
      <BalanceMeter value={tilt} label="Shelf level" />
      <label className="grid gap-3 text-sm text-muted-foreground">
        Tilt
        <Slider min={-10} max={10} step={0.1} value={tilt} onChange={(event) => setTilt(Number(event.target.value))} />
      </label>
      <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => setTilt(0)}>
        Level it
      </Button>
    </div>
  );
}

export default BalanceMeterDemo;
