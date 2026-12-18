"use client";

/**
 * Carte de chaleur à deux axes demo, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartHeatmapBinxy } from "@/registry/dahomey/vipcharts/charts/chart-heatmap-binxy";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <ChartHeatmapBinxy />
    </div>
  );
}
