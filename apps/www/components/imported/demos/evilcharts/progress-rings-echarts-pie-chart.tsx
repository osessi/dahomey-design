"use client";

/**
 * progress-rings-echarts-pie-chart demo, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsProgressRingsPieChart as Shown } from "@/registry/dahomey/evilcharts/blocks/progress-rings-echarts-pie-chart";

export default function Preview() {
  return (
    <div className="h-[420px] w-full">
      <Shown />
    </div>
  );
}
