"use client";

/**
 * ex-outside-labels-sankey-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilSankeyChart } from "../../charts/recharts-sankey-chart";
import type { SankeyData } from "recharts";
import { type ChartConfig } from "../../ui/recharts-chart";

// Marketing funnel data
const data: SankeyData = {
  nodes: [
    { name: "Organic" },
    { name: "PaidAds" },
    { name: "Social" },
    { name: "Landing" },
    { name: "Product" },
    { name: "Cart" },
    { name: "Purchase" },
    { name: "Bounced" },
  ],
  links: [
    { source: 0, target: 3, value: 42000 },
    { source: 1, target: 3, value: 28000 },
    { source: 2, target: 3, value: 18000 },
    { source: 3, target: 4, value: 52000 },
    { source: 3, target: 7, value: 36000 },
    { source: 4, target: 5, value: 31000 },
    { source: 4, target: 7, value: 21000 },
    { source: 5, target: 6, value: 24000 },
    { source: 5, target: 7, value: 7000 },
  ],
};

const chartConfig = {
  Organic: {
    label: "Organic Search",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  PaidAds: {
    label: "Paid Ads",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  Social: {
    label: "Social Media",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  Landing: {
    label: "Landing Page",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Product: {
    label: "Product Page",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Cart: {
    label: "Cart",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Purchase: {
    label: "Purchase",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Bounced: {
    label: "Bounced",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleOutsideLabelsSankeyChart() {
  return (
    <EvilSankeyChart
      className="h-full w-full p-4"
      data={data}
      config={chartConfig}
      nodeWidth={8}
      nodePadding={20}
    >
      <EvilSankeyChart.Node isClickable radius={4}>
        <EvilSankeyChart.NodeLabel
          position="outside" // [!code highlight]
          showValues // [!code highlight]
          valueFormatter={(value) => value.toLocaleString()}
        />
      </EvilSankeyChart.Node>
      <EvilSankeyChart.Link variant="source" />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}
