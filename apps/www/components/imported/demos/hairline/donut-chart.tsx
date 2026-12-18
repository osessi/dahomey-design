"use client";

/**
 * Donut chart demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DonutChart } from "@/registry/dahomey/hairline/donut-chart";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<DonutChart
  title="Spend by service"
  data={[
    { id: "compute", label: "Compute", value: 5240 },
    { id: "storage", label: "Storage", value: 3180 },
    { id: "bandwidth", label: "Bandwidth", value: 2260 },
  ]}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
/>
    </div>
  );
}
