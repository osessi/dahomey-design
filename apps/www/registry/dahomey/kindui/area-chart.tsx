"use client";

/**
 * Area Chart, from Kind UI charts (https://kindui.dev/docs/charts).
 * Copyright (c) 2026 Bhavesh Chowdhury. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AreaChart, type SeriesConfig } from "@kind-ui/charts";

const data = [
  { month: "Jan", visitors: 420 },
  { month: "Feb", visitors: 580 },
  { month: "Mar", visitors: 510 },
  { month: "Apr", visitors: 760 },
  { month: "May", visitors: 680 },
  { month: "Jun", visitors: 910 },
  { month: "Jul", visitors: 840 },
  { month: "Aug", visitors: 1070 },
  { month: "Sep", visitors: 960 },
  { month: "Oct", visitors: 1180 },
  { month: "Nov", visitors: 1110 },
  { month: "Dec", visitors: 1360 },
];

const config = {
  visitors: { label: "Visitors", color: "var(--brand-2)" },
} satisfies SeriesConfig;

export default function VisitorsChart() {
  return (
    <AreaChart
      data={data}
      config={config}
      animate
      margin={{ right: 16 }}
      aria-label="Monthly visitors"
    >
      <AreaChart.Grid />
      <AreaChart.XAxis dataKey="month" />
      <AreaChart.YAxis width={40} />
      <AreaChart.Series dataKey="visitors" type="monotone" strokeWidth={2} fillOpacity={0.25} />
      <AreaChart.Tooltip />
      <AreaChart.Legend />
    </AreaChart>
  );
}
