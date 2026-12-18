"use client";

/**
 * Steps demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Steps } from "@/registry/dahomey/hairline/steps";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Steps current={1} steps={[{ label: "Cart" }, { label: "Details" }, { label: "Payment" }, { label: "Done" }]} />
    </div>
  );
}
