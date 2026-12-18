"use client";

/**
 * ex-gradient-colors-radar-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilRadarChart } from "../../charts/recharts-radar-chart";
import { type ChartConfig } from "../../ui/recharts-chart";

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
      light: ["var(--primary)", "var(--brand-2)", "var(--brand-2)"], // Indigo -> Purple -> Pink // [!code highlight]
      dark: ["var(--primary)", "var(--brand-2)", "var(--brand-3)"], // [!code highlight]
    },
  },
  mobile: {
    label: "Mobile",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--primary)"], // Teal -> Cyan -> Blue // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--primary)"], // [!code highlight]
    },
  },
} satisfies ChartConfig;

export function EvilExampleRadarChart() {
  return (
    <EvilRadarChart data={data} config={chartConfig} className="h-full w-full p-4">
      <EvilRadarChart.PolarGrid />
      <EvilRadarChart.PolarAngleAxis dataKey="skill" />
      <EvilRadarChart.Legend />
      <EvilRadarChart.Tooltip />
      <EvilRadarChart.Radar dataKey="desktop" variant="filled">
        <EvilRadarChart.Dot variant="colored-border" />
        <EvilRadarChart.ActiveDot variant="default" />
      </EvilRadarChart.Radar>
      <EvilRadarChart.Radar dataKey="mobile" variant="filled">
        <EvilRadarChart.Dot variant="colored-border" />
        <EvilRadarChart.ActiveDot variant="default" />
      </EvilRadarChart.Radar>
    </EvilRadarChart>
  );
}
