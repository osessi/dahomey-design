"use client";

/**
 * Liquid log demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiquidLog } from "@/registry/dahomey/hairline/liquid-log";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<LiquidLog title="Water" goal={2000} step={250} unit="ml" defaultValue={750} />
    </div>
  );
}
