"use client";

/**
 * Segmented control demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SegmentedControl } from "@/registry/dahomey/hairline/segmented-control";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SegmentedControl label="View" defaultValue="week" options={[
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
]} />
    </div>
  );
}
