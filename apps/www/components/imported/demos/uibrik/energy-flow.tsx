"use client";

/**
 * Energy Flow demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EnergyFlow } from "@/registry/dahomey/uibrik/energy-flow/energy-flow";

export default function Preview() {
  return (
    <>
    <EnergyFlow
      title="Energy"
      color="var(--primary)"
      live
      interval={1600}
      capacity={13.5}
      maxBatteryPower={3.8}
      showCurve
      now={14.4}
      width={420}
      defaultValue={{ solar: 4.6, home: 2.1, battery: 64 }}
      defaultSelected={null}
    />
    </>
  );
}
