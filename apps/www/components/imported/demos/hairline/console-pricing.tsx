"use client";

/**
 * Console pricing demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ConsolePricing } from "@/registry/dahomey/hairline/console-pricing";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ConsolePricing
  onCommitPlan={async ({ planId, billing, faders, estimatedMonthly }) => {
    await fetch("/api/provision", {
      method: "POST",
      body: JSON.stringify({ planId, billing, faders, estimatedMonthly }),
    });
  }}
/>
    </div>
  );
}
