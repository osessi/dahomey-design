"use client";

/**
 * Barres horizontales demo, from vip/ui charts (https://vip-ui.dev/charts).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartBarHorizontal } from "@/registry/dahomey/vipcharts/charts/chart-bar-horizontal";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <ChartBarHorizontal />
    </div>
  );
}
