"use client";

/**
 * Sparkline Stats demo, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SparklineStats } from "@/registry/dahomey/geturui/charts/sparkline-stats";

export default function Demo() {
  return (
    <SparklineStats
      stats={[
        { label: "Revenue", value: 48210, prefix: "$", delta: 12.4, data: [31, 33, 32, 36, 38, 41] },
        { label: "Churn", value: 2.4, suffix: "%", decimals: 1, delta: -0.6, invert: true, data: [3.1, 2.9, 2.8, 2.6, 2.4] },
      ]}
    />
  );
}