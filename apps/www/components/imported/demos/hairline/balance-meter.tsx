"use client";

/**
 * Balance meter demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BalanceMeter } from "@/registry/dahomey/hairline/balance-meter";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<BalanceMeter
  title="Net cash flow"
  inflow={{ label: "In", value: 12480 }}
  outflow={{ label: "Out", value: 9860 }}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
/>
    </div>
  );
}
