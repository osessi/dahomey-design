"use client";

/**
 * Sparkline demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Sparkline } from "@/registry/dahomey/hairline/sparkline";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Sparkline
  data={[12, 14, 18, 16, 22, 28, 24, 32]}
  height={28}
  variant="area"
  prefix="$"
/>
    </div>
  );
}
