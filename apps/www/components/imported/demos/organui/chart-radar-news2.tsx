"use client";

/**
 * NEWS2 radar chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartRadarNews2 } from "@/registry/dahomey/organui/charts/chart-radar-news2";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartRadarNews2 />
    </div>
  );
}
