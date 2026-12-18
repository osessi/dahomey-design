"use client";

/**
 * ex-gradient-colors-pie-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilPieChart } from "../../charts/recharts-pie-chart";
import { type ChartConfig } from "../../ui/recharts-chart";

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

export function EvilExamplePieChart() {
  return (
    <EvilPieChart
      className="h-full w-full p-4"
      data={data}
      dataKey="visitors"
      nameKey="browser"
      config={chartConfig}
    >
      <EvilPieChart.Legend isClickable />
      <EvilPieChart.Tooltip />
      <EvilPieChart.Pie isClickable />
    </EvilPieChart>
  );
}
