"use client";

/**
 * ex-gradient-colors-bump-echarts-area-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsAreaChart, type ChartConfig } from "../../charts/echarts-area-chart";

const data = [
  { month: "January", desktop: 342, mobile: 245 },
  { month: "February", desktop: 876, mobile: 654 },
  { month: "March", desktop: 512, mobile: 387 },
  { month: "April", desktop: 629, mobile: 521 },
  { month: "May", desktop: 458, mobile: 412 },
  { month: "June", desktop: 781, mobile: 598 },
  { month: "July", desktop: 394, mobile: 312 },
  { month: "August", desktop: 925, mobile: 743 },
  { month: "September", desktop: 647, mobile: 489 },
  { month: "October", desktop: 532, mobile: 476 },
  { month: "November", desktop: 803, mobile: 687 },
  { month: "December", desktop: 271, mobile: 198 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["var(--primary)", "var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--brand-2)"], // [!code highlight]
      dark: ["var(--primary)", "var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--brand-2)"], // [!code highlight]
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
} satisfies ChartConfig;

export function EChartsExampleAreaChart() {
  return (
    <EChartsAreaChart
      data={data}
      config={chartConfig}
      className="h-full w-full p-4"
      stackType="stacked"
      curveType="bump"
    >
      <EChartsAreaChart.Grid />
      <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EChartsAreaChart.Legend isClickable />
      <EChartsAreaChart.Tooltip />
      <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
        <EChartsAreaChart.Dot variant="colored-border" />
        <EChartsAreaChart.ActiveDot variant="default" />
      </EChartsAreaChart.Area>
      <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
        <EChartsAreaChart.Dot variant="colored-border" />
        <EChartsAreaChart.ActiveDot variant="default" />
      </EChartsAreaChart.Area>
    </EChartsAreaChart>
  );
}
