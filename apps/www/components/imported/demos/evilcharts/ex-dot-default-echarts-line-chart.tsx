"use client";

/**
 * ex-dot-default-echarts-line-chart demo, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsDotDefaultLineChart as Shown } from "@/registry/dahomey/evilcharts/examples/echarts/ex-dot-default-echarts-line-chart";

export default function Preview() {
  return (
    <div className="h-[420px] w-full">
      <Shown />
    </div>
  );
}
