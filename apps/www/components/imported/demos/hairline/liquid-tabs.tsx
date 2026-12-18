"use client";

/**
 * Liquid tabs demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiquidTabs } from "@/registry/dahomey/hairline/liquid-tabs";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<LiquidTabs label="Sections" defaultValue="overview" tabs={[
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
  { value: "settings", label: "Settings" },
]} />
    </div>
  );
}
