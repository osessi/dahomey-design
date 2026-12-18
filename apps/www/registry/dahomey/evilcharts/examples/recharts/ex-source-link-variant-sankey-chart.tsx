"use client";

/**
 * ex-source-link-variant-sankey-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilSankeyChart } from "../../charts/recharts-sankey-chart";
import type { SankeyData } from "recharts";
import { type ChartConfig } from "../../ui/recharts-chart";

// Data pipeline - sources through processing to destinations
const data: SankeyData = {
  nodes: [
    { name: "API" },
    { name: "Database" },
    { name: "Logs" },
    { name: "Ingestion" },
    { name: "Transform" },
    { name: "Analytics" },
    { name: "MLPipeline" },
    { name: "Dashboard" },
    { name: "Archive" },
  ],
  links: [
    { source: 0, target: 3, value: 85000 },
    { source: 1, target: 3, value: 62000 },
    { source: 2, target: 3, value: 43000 },
    { source: 3, target: 4, value: 190000 },
    { source: 4, target: 5, value: 95000 },
    { source: 4, target: 6, value: 55000 },
    { source: 4, target: 8, value: 40000 },
    { source: 5, target: 7, value: 72000 },
    { source: 5, target: 8, value: 23000 },
    { source: 6, target: 7, value: 38000 },
    { source: 6, target: 8, value: 17000 },
  ],
};

const chartConfig = {
  API: {
    label: "API Events",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Database: {
    label: "Database",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  Logs: {
    label: "Log Files",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Ingestion: {
    label: "Ingestion Layer",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Transform: {
    label: "Transform",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Analytics: {
    label: "Analytics",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  MLPipeline: {
    label: "ML Pipeline",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  Dashboard: {
    label: "Dashboard",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Archive: {
    label: "Archive",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleSankeyChart() {
  return (
    <EvilSankeyChart className="h-full w-full p-4" data={data} config={chartConfig}>
      <EvilSankeyChart.Node isClickable />
      <EvilSankeyChart.Link
        variant="source" // [!code highlight]
      />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}
