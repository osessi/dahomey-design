"use client";

/**
 * ex-gradient-colors-echarts-radial-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsRadialChart, type ChartConfig } from "../../charts/echarts-radial-chart";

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
      light: ["var(--brand-2)", "var(--primary)", "var(--brand-3)"], // Coral -> Gold -> Electric Blue // [!code highlight]
      dark: ["var(--brand-2)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  safari: {
    label: "Safari",
    colors: {
      light: ["var(--primary)", "var(--brand-2)", "var(--primary)"], // Lavender -> Pink -> Sunflower // [!code highlight]
      dark: ["var(--primary)", "var(--brand-2)", "var(--primary)"], // [!code highlight]
    },
  },
  firefox: {
    label: "Firefox",
    colors: {
      light: ["var(--brand-3)", "var(--primary)", "var(--brand-2)"], // Turquoise -> Blue -> Purple // [!code highlight]
      dark: ["var(--brand-3)", "var(--primary)", "var(--brand-2)"], // [!code highlight]
    },
  },
  edge: {
    label: "Edge",
    colors: {
      light: ["var(--primary)", "var(--primary)", "var(--brand-2)"], // Tangerine -> Vermillion -> Wine // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--brand-2)"], // [!code highlight]
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // Mint -> Jungle -> Teal // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
} satisfies ChartConfig;

export function EChartsExampleRadialChart() {
  return (
    <EChartsRadialChart
      className="h-full w-full p-4"
      data={data}
      nameKey="browser"
      config={chartConfig}
    >
      <EChartsRadialChart.Legend />
      <EChartsRadialChart.Tooltip />
      <EChartsRadialChart.RadialBar dataKey="visitors" />
    </EChartsRadialChart>
  );
}
