"use client";

/**
 * Kbd demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Kbd } from "@/registry/dahomey/hairline/kbd";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Kbd keys="mod+k" />
<Kbd keys={["shift", "mod", "p"]} live />
    </div>
  );
}
