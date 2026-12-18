"use client";

/**
 * Ledger pricing demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LedgerPricing } from "@/registry/dahomey/hairline/ledger-pricing";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<LedgerPricing
  tone="day"
  onSelectTier={async ({ tierId, billing }) => {
    console.log("Selected:", tierId, billing);
  }}
/>
    </div>
  );
}
