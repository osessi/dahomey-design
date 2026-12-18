"use client";

/**
 * Cardiac rehab line chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartLineRehab } from "@/registry/dahomey/organui/charts/chart-line-rehab";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 760 }}>
      <ChartLineRehab />
    </div>
  );
}
