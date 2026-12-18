"use client";

/**
 * Courbes multiples demo, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartLineMultiple } from "@/registry/dahomey/vipcharts/charts/chart-line-multiple";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <ChartLineMultiple />
    </div>
  );
}
