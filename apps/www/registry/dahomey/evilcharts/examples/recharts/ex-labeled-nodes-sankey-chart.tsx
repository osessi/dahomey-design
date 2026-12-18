"use client";

/**
 * ex-labeled-nodes-sankey-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilSankeyChart } from "../../charts/recharts-sankey-chart";
import type { SankeyData } from "recharts";
import { type ChartConfig } from "../../ui/recharts-chart";

// Sales report data - similar to the design with CRT, PPT, DMG categories
const data: SankeyData = {
  nodes: [
    { name: "CRT_L" }, // Left CRT
    { name: "PPT_L" }, // Left PPT
    { name: "DMG_L" }, // Left DMG
    { name: "PPT_M" }, // Middle PPT
    { name: "DMG_M" }, // Middle DMG
    { name: "CRT_R" }, // Right CRT
    { name: "PPT_R" }, // Right PPT
    { name: "DMG_R" }, // Right DMG
  ],
  links: [
    // From left CRT to middle nodes
    { source: 0, target: 3, value: 750 },
    { source: 0, target: 4, value: 502 },

    // From left PPT to middle nodes
    { source: 1, target: 3, value: 1500 },
    { source: 1, target: 4, value: 1498 },

    // From left DMG to middle nodes
    { source: 2, target: 3, value: 3931 },
    { source: 2, target: 4, value: 1612 },

    // From middle PPT to right nodes
    { source: 3, target: 5, value: 2000 },
    { source: 3, target: 6, value: 2091 },
    { source: 3, target: 7, value: 1840 },

    // From middle DMG to right nodes
    { source: 4, target: 5, value: 1991 },
    { source: 4, target: 7, value: 1158 },
  ],
};

const chartConfig = {
  CRT_L: {
    label: "CRT",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  PPT_L: {
    label: "PPT",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  DMG_L: {
    label: "DMG",
    colors: {
      light: ["var(--brand-3)", "var(--brand-2)"],
      dark: ["var(--brand-3)", "var(--brand-2)"],
    },
  },
  PPT_M: {
    label: "PPT",
    colors: {
      light: ["var(--brand-2)"],
      dark: ["var(--brand-2)"],
    },
  },
  DMG_M: {
    label: "DMG",
    colors: {
      light: ["var(--brand-3)", "var(--brand-2)"],
      dark: ["var(--brand-3)", "var(--brand-2)"],
    },
  },
  CRT_R: {
    label: "CRT",
    colors: {
      light: ["var(--brand-3)"],
      dark: ["var(--brand-3)"],
    },
  },
  PPT_R: {
    label: "PPT",
    colors: {
      light: ["var(--brand-2)", "var(--brand-3)"],
      dark: ["var(--brand-2)", "var(--brand-3)"],
    },
  },
  DMG_R: {
    label: "DMG",
    colors: {
      light: ["var(--brand-3)", "var(--brand-3)"],
      dark: ["var(--brand-3)", "var(--brand-3)"],
    },
  },
} satisfies ChartConfig;

export function EvilExampleLabeledNodesSankeyChart() {
  return (
    <EvilSankeyChart
      className="h-full w-full p-4"
      data={data}
      config={chartConfig}
      nodeWidth={80}
      nodePadding={24}
    >
      <EvilSankeyChart.Node isClickable radius={4}>
        <EvilSankeyChart.NodeLabel
          position="inside" // [!code highlight]
          showValues // [!code highlight]
          valueFormatter={(value) => value.toLocaleString()}
        />
      </EvilSankeyChart.Node>
      <EvilSankeyChart.Link variant="gradient" verticalPadding={8} />
      <EvilSankeyChart.Tooltip />
    </EvilSankeyChart>
  );
}
