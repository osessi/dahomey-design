"use client";

/**
 * Forest plot line chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartLineForestPlot } from "@/registry/dahomey/organui/charts/chart-line-forest-plot";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartLineForestPlot />
    </div>
  );
}
