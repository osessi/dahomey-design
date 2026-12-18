"use client";

/**
 * Sheet demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Sheet } from "@/registry/dahomey/hairline/sheet";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Sheet trigger={<button>Filters</button>} side="bottom" title="Filters">
  …
</Sheet>
    </div>
  );
}
