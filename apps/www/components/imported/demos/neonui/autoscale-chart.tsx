"use client";

/**
 * AutoscaleChart demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AutoscaleChart } from "@/registry/dahomey/neonui/autoscale-chart/autoscale-chart";
import { bounds, usage } from "@/registry/dahomey/neonui/autoscale-chart/fixtures";

export const AutoscaleChartDemo = () => (
  <AutoscaleChart
    className="w-full max-w-2xl"
    data={usage}
    max={bounds.max}
    min={bounds.min}
  />
);

export default AutoscaleChartDemo;
