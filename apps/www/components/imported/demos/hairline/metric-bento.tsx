"use client";

/**
 * Metric bento demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MetricBento } from "@/registry/dahomey/hairline/metric-bento";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<MetricBento
  eyebrow="Analytics overview"
  heading="Every number you check, on one surface."
/>
    </div>
  );
}
