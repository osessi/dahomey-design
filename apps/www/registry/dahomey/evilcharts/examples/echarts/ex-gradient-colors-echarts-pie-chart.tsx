"use client";

/**
 * ex-gradient-colors-echarts-pie-chart, from EvilCharts (https://evilcharts.com).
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
      light: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  safari: {
    label: "Safari",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
  firefox: {
    label: "Firefox",
    colors: {
      light: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  edge: {
    label: "Edge",
    colors: {
      light: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
      dark: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--primary)"], // [!code highlight]
      dark: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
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
      <EChartsPieChart.Pie isClickable />
    </EChartsPieChart>
  );
}
