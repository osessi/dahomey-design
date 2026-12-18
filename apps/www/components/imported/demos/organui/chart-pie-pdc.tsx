"use client";

/**
 * Medication adherence pie chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartPiePdc } from "@/registry/dahomey/organui/charts/chart-pie-pdc";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartPiePdc />
    </div>
  );
}
