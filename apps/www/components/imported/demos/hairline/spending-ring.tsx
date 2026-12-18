"use client";

/**
 * Spending ring demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SpendingRing } from "@/registry/dahomey/hairline/spending-ring";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SpendingRing
  label="Spent in October"
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
  data={[
    { id: "food", label: "Food", value: 612, budget: 550, children: [
      { id: "groceries", label: "Groceries", value: 342 },
      { id: "restaurants", label: "Restaurants", value: 188 },
    ] },
    { id: "home", label: "Home", value: 1450 },
  ]}
/>
    </div>
  );
}
