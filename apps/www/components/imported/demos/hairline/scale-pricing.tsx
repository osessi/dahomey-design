"use client";

/**
 * Scale pricing demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScalePricing } from "@/registry/dahomey/hairline/scale-pricing";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ScalePricing
  onSelectPlan={async ({ planId, billing, volumeId }) => {
    const res = await fetch("/api/checkout", {
      method: "POST",
      body: JSON.stringify({ planId, billing, volumeId }),
    });
    const { url } = await res.json();
    window.location.href = url;
  }}
/>
    </div>
  );
}
