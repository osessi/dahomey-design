"use client";

/**
 * ex-padded-echarts-pie-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsPieChart, type ChartConfig } from "../../charts/echarts-pie-chart";

const data = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
];

const chartConfig = {
  chrome: {
    label: "Chrome",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  safari: {
    label: "Safari",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  firefox: {
    label: "Firefox",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  edge: {
    label: "Edge",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
} satisfies ChartConfig;

export function EChartsExamplePieChart() {
  return (
    <EChartsPieChart
      className="h-full w-full p-4"
      data={data}
      dataKey="visitors"
      nameKey="browser"
      config={chartConfig}
    >
      <EChartsPieChart.Legend isClickable />
      <EChartsPieChart.Tooltip />
      <EChartsPieChart.Pie
        isClickable
        innerRadius={30} // [!code highlight]
        paddingAngle={4} // [!code highlight]
        cornerRadius={8} // [!code highlight]
      />
    </EChartsPieChart>
  );
}
