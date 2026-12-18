"use client";

/**
 * ex-svg-renderer-echarts-area-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsAreaChart, type ChartConfig } from "../../charts/echarts-area-chart";

const data = [
  { month: "January", visitors: 342 },
  { month: "February", visitors: 876 },
  { month: "March", visitors: 512 },
  { month: "April", visitors: 629 },
  { month: "May", visitors: 458 },
  { month: "June", visitors: 781 },
];

const chartConfig = {
  visitors: {
    label: "Visitors",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
} satisfies ChartConfig;

export function EChartsSvgRendererAreaChart() {
  return (
    <EChartsAreaChart
      renderer="svg" // [!code highlight]
      data={data}
      config={chartConfig}
      className="h-full w-full p-4"
      xDataKey="month"
    >
      <EChartsAreaChart.Grid />
      <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
      <EChartsAreaChart.Tooltip />
      <EChartsAreaChart.Area dataKey="visitors" variant="gradient">
        <EChartsAreaChart.ActiveDot variant="colored-border" />
      </EChartsAreaChart.Area>
      <EChartsAreaChart.Brush />
    </EChartsAreaChart>
  );
}
