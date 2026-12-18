"use client";

/**
 * Usage Chart Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UsageChart } from "@/registry/dahomey/reactframe/usage-chart/usage-chart";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <UsageChart />
    </div>
  );
}
