"use client";

/**
 * ex-svg-renderer-echarts-radar-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsRadarChart, type ChartConfig } from "../../charts/echarts-radar-chart";

const data = [
  { skill: "JavaScript", desktop: 186, mobile: 80 },
  { skill: "TypeScript", desktop: 305, mobile: 200 },
  { skill: "React", desktop: 237, mobile: 120 },
  { skill: "Node.js", desktop: 173, mobile: 190 },
  { skill: "CSS", desktop: 209, mobile: 130 },
  { skill: "Python", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
} satisfies ChartConfig;

export function EChartsSvgRendererRadarChart() {
  return (
    <EChartsRadarChart
      renderer="svg" // [!code highlight]
      data={data}
      config={chartConfig}
      className="h-full w-full p-4"
    >
      <EChartsRadarChart.PolarGrid />
      <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
      <EChartsRadarChart.Legend isClickable />
      <EChartsRadarChart.Tooltip />
      <EChartsRadarChart.Radar dataKey="desktop" variant="filled" isClickable>
        <EChartsRadarChart.Dot variant="colored-border" />
        <EChartsRadarChart.ActiveDot variant="default" />
      </EChartsRadarChart.Radar>
      <EChartsRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
        <EChartsRadarChart.Dot variant="colored-border" />
        <EChartsRadarChart.ActiveDot variant="default" />
      </EChartsRadarChart.Radar>
    </EChartsRadarChart>
  );
}
