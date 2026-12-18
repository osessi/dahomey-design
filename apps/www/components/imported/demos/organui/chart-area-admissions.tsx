"use client";

/**
 * Admissions area chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartAreaAdmissions } from "@/registry/dahomey/organui/charts/chart-area-admissions";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartAreaAdmissions />
    </div>
  );
}
