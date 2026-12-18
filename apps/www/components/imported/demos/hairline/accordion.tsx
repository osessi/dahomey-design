"use client";

/**
 * Accordion demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Accordion } from "@/registry/dahomey/hairline/accordion";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Accordion items={[
  { value: "shipping", title: "Shipping", content: "Ships in 2 days." },
  { value: "returns", title: "Returns", content: "30 days, free." },
]} />
    </div>
  );
}
