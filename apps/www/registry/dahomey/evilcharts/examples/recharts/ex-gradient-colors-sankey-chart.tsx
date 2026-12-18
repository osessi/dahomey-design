"use client";

/**
 * ex-gradient-colors-sankey-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilSankeyChart } from "../../charts/recharts-sankey-chart";
import type { SankeyData } from "recharts";
import { type ChartConfig } from "../../ui/recharts-chart";

// Budget allocation - revenue to expenses
const data: SankeyData = {
  nodes: [
    { name: "ProductSales" },
    { name: "Subscriptions" },
    { name: "Services" },
    { name: "TotalRevenue" },
    { name: "Research" },
    { name: "Marketing" },
    { name: "Operations" },
    { name: "Salaries" },
    { name: "Profit" },
  ],
  links: [
    { source: 0, target: 3, value: 450000 },
    { source: 1, target: 3, value: 320000 },
    { source: 2, target: 3, value: 180000 },
    { source: 3, target: 4, value: 185000 },
    { source: 3, target: 5, value: 142000 },
    { source: 3, target: 6, value: 198000 },
    { source: 3, target: 7, value: 285000 },
    { source: 3, target: 8, value: 140000 },
  ],
};

const chartConfig = {
  ProductSales: {
    label: "Product Sales",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
  Subscriptions: {
    label: "Subscriptions",
    colors: {
      light: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  Services: {
    label: "Services",
    colors: {
      light: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
      dark: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
    },
  },
  TotalRevenue: {
    label: "Total Revenue",
    colors: {
      light: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  Research: {
    label: "R&D",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
  Marketing: {
    label: "Marketing",
    colors: {
      light: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
      dark: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], // [!code highlight]
    },
  },
  Operations: {
    label: "Operations",
    colors: {
      light: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
      dark: ["var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)", "var(--primary)"], // [!code highlight]
    },
  },
  Salaries: {
    label: "Salaries",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
  Profit: {
    label: "Profit",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
      dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], // [!code highlight]
    },
  },
} satisfies ChartConfig;

export function EvilExampleSankeyChart() {
  return (
    <EvilSankeyChart className="h-full w-full p-4" data={data} config={chartConfig}>
      <EvilSankeyChart.Node isClickable>
        <EvilSankeyChart.NodeLabel position="outside" showValues />
      </EvilSankeyChart.Node>
      <EvilSankeyChart.Link variant="gradient" />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}
