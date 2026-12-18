"use client";

/**
 * ex-overlapping-padded-pie-chart demo, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvilExamplePieChart as Shown } from "@/registry/dahomey/evilcharts/examples/recharts/ex-overlapping-padded-pie-chart";

export default function Preview() {
  return (
    <div className="h-[420px] w-full">
      <Shown />
    </div>
  );
}
