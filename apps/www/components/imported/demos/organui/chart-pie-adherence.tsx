"use client";

/**
 * Doses pie chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartPieAdherence } from "@/registry/dahomey/organui/charts/chart-pie-adherence";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartPieAdherence />
    </div>
  );
}
