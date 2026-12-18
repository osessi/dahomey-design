"use client";

/**
 * Stats band demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StatsBand } from "@/registry/dahomey/hairline/stats-band";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<StatsBand
  stats={[
    { value: 12480, label: "Teams shipping", format: { notation: "compact" }, suffix: "+" },
    { value: 99.98, label: "Uptime", suffix: "%" },
  ]}
/>
    </div>
  );
}
