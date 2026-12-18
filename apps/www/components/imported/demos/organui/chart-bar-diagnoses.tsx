"use client";

/**
 * Length of stay bar chart demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartBarDiagnoses } from "@/registry/dahomey/organui/charts/chart-bar-diagnoses";

export default function Demo() {
  return (
    <div className="w-full" style={{ maxWidth: 560 }}>
      <ChartBarDiagnoses />
    </div>
  );
}
