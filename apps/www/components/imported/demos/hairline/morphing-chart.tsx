"use client";

/**
 * Morphing chart demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MorphingChart } from "@/registry/dahomey/hairline/morphing-chart";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<MorphingChart
  title="Revenue"
  caption="January to December 2025"
  labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
  values={[6100, 5800, 7400, 9200, 11800, 14900, 17600, 16900, 12100, 9400, 7300, 8900]}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
/>
    </div>
  );
}
