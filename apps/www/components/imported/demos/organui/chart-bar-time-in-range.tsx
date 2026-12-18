"use client";

/**
 * Time in range bar chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartBarTimeInRange } from "@/registry/dahomey/organui/charts/chart-bar-time-in-range";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartBarTimeInRange />
    </div>
  );
}
