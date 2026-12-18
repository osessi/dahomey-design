"use client";

/**
 * Pricing toggle demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Price, PricingToggle } from "@/registry/dahomey/hairline/pricing-toggle";
import "./_sounds";

export default function Demo() {
const [billing, setBilling] = useState("monthly");
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PricingToggle value={billing} onValueChange={setBilling} />
<Price amount={billing === "yearly" ? 23 : 29} note={billing === "yearly" ? "$276 billed yearly" : "Billed monthly"} />
    </div>
  );
}
