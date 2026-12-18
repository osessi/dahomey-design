"use client";

/**
 * Composition Chart, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CompositionChart } from "../../charts/composition-chart";

const periods = Array.from({ length: 36 }, (_, index) =>
  new Date(Date.UTC(2026, 7, index + 1)).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
);
// Illustrative acquisition data. The library itself never generates observations.
const series = [
  { id: "organic", name: "Organic search", color: "var(--primary)", base: 46, trend: -0.45 },
  { id: "direct", name: "Direct", color: "var(--brand-3)", base: 24, trend: 0.12 },
  { id: "referral", name: "Referrals", color: "var(--brand-3)", base: 10, trend: 0.32 },
  { id: "social", name: "Social", color: "var(--primary)", base: 12, trend: 0.06 },
  { id: "email", name: "Email", color: "var(--brand-2)", base: 5, trend: 0.09 },
  { id: "other", name: "Other", color: "#a1a1aa", base: 3, trend: 0.02 },
].map(({ base, trend, ...row }, i) => ({
  ...row,
  values: periods.map((_, day) =>
    Math.round((base + day * trend + Math.sin(day * 1.7 + i * 2) * Math.min(base / 3, 5)) * 120),
  ),
}));

function CompositionPreview({ view }: { view: "bar" | "area" }) {
  return (
    <CompositionChart
      view={view}
      series={series}
      periods={periods}
      label="Illustrative acquisition channel shares"
      formatValue={(value) => `${value.toLocaleString("en")} visits`}
    />
  );
}

export function CompositionChartPreview() {
  return (
    <div className="w-full space-y-10">
      <CompositionPreview view="bar" />
      <div className="border-t border-border pt-10">
        <CompositionPreview view="area" />
      </div>
    </div>
  );
}
