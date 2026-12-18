"use client";

/**
 * Barres empilées demo, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartBarStacked } from "@/registry/dahomey/vipcharts/charts/chart-bar-stacked";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <ChartBarStacked />
    </div>
  );
}
