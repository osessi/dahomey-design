"use client";

/**
 * Radio group demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RadioGroup } from "@/registry/dahomey/hairline/radio-group";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<RadioGroup
  label="Plan"
  variant="cards"
  defaultValue="pro"
  options={[
    { value: "starter", label: "Starter", description: "One template", aside: "$39" },
    { value: "pro", label: "All access", description: "Every template, every update", aside: "$149" },
  ]}
/>
    </div>
  );
}
