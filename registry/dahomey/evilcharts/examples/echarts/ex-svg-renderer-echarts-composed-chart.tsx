"use client";

/**
 * ex-svg-renderer-echarts-composed-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsComposedChart, type ChartConfig } from "../../charts/echarts-composed-chart";

const data = [
  { month: "January", revenue: 4200, profit: 1800 },
  { month: "February", revenue: 5800, profit: 2400 },
  { month: "March", revenue: 4100, profit: 1600 },
  { month: "April", revenue: 6200, profit: 2800 },
  { month: "May", revenue: 5400, profit: 2200 },
  { month: "June", revenue: 7800, profit: 3400 },
  { month: "July", revenue: 6100, profit: 2600 },
  { month: "August", revenue: 8200, profit: 3800 },
  { month: "September", revenue: 5900, profit: 2500 },
  { month: "October", revenue: 6800, profit: 3000 },
  { month: "November", revenue: 7200, profit: 3200 },
  { month: "December", revenue: 9100, profit: 4200 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--brand-2)"],
    },
  },
  profit: {
    label: "Profit",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
} satisfies ChartConfig;

export function EChartsSvgRendererComposedChart() {
  return (
    <EChartsComposedChart
      renderer="svg" // [!code highlight]
      className="h-full w-full p-4"
      xDataKey="month"
      data={data}
      config={chartConfig}
    >
      <EChartsComposedChart.Grid />
      <EChartsComposedChart.XAxis
        dataKey="month"
        tickFormatter={(value) => value.substring(0, 3)}
      />
      <EChartsComposedChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
      <EChartsComposedChart.Legend isClickable />
      <EChartsComposedChart.Tooltip />
      <EChartsComposedChart.Bar dataKey="revenue" isClickable />
      <EChartsComposedChart.Line dataKey="profit" isClickable>
        <EChartsComposedChart.ActiveDot variant="colored-border" />
        <EChartsComposedChart.Dot variant="default" />
      </EChartsComposedChart.Line>
    </EChartsComposedChart>
  );
}
