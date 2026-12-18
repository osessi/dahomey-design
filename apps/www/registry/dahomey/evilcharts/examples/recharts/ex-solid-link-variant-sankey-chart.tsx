"use client";

/**
 * ex-solid-link-variant-sankey-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilSankeyChart } from "../../charts/recharts-sankey-chart";
import type { SankeyData } from "recharts";
import { type ChartConfig } from "../../ui/recharts-chart";

// E-commerce journey - traffic to purchase
const data: SankeyData = {
  nodes: [
    { name: "Direct" },
    { name: "Email" },
    { name: "Referral" },
    { name: "Browse" },
    { name: "Search" },
    { name: "ViewItem" },
    { name: "AddToCart" },
    { name: "Checkout" },
    { name: "Abandoned" },
  ],
  links: [
    { source: 0, target: 3, value: 15200 },
    { source: 1, target: 3, value: 8400 },
    { source: 2, target: 3, value: 6800 },
    { source: 3, target: 4, value: 18600 },
    { source: 3, target: 8, value: 11800 },
    { source: 4, target: 5, value: 12400 },
    { source: 4, target: 8, value: 6200 },
    { source: 5, target: 6, value: 8100 },
    { source: 5, target: 8, value: 4300 },
    { source: 6, target: 7, value: 5400 },
    { source: 6, target: 8, value: 2700 },
  ],
};

const chartConfig = {
  Direct: {
    label: "Direct Traffic",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Email: {
    label: "Email Campaign",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  Referral: {
    label: "Referral",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Browse: {
    label: "Browse",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Search: {
    label: "Search",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  ViewItem: {
    label: "View Item",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  AddToCart: {
    label: "Add to Cart",
    colors: {
      light: ["var(--primary)"],
      dark: ["var(--primary)"],
    },
  },
  Checkout: {
    label: "Checkout",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  Abandoned: {
    label: "Abandoned",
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
        variant="solid" // [!code highlight]
      />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}
