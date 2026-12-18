"use client";

/**
 * Écart entre deux courbes demo, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartLineDifference } from "@/registry/dahomey/vipcharts/charts/chart-line-difference";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <ChartLineDifference />
    </div>
  );
}
