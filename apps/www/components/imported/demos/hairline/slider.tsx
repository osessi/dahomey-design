"use client";

/**
 * Slider demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider } from "@/registry/dahomey/hairline/slider";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Slider label="Volume" defaultValue={60} />
<Slider label="Price" min={0} max={200} step={5} defaultValue={[40, 120]} format={(v) => `$${v}`} />
    </div>
  );
}
