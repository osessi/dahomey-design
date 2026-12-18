"use client";

/**
 * Share bar demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShareBar } from "@/registry/dahomey/hairline/share-bar";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ShareBar
  title="Visitors"
  caption="By source, last 30 days"
  items={[
    { key: "search", label: "Organic search", value: 18420 },
    { key: "direct", label: "Direct", value: 12960 },
    { key: "social", label: "Social", value: 7310 },
  ]}
/>
    </div>
  );
}
