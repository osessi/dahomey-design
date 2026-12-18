"use client";

/**
 * Time range picker demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TimeRangePicker, resolveTimeRange, type TimeRange } from "@/registry/dahomey/hairline/time-range-picker";
import "./_sounds";

export default function Demo() {
const [range, setRange] = useState<TimeRange>({ type: "relative", duration: 15 * 60_000 });
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TimeRangePicker value={range} onValueChange={setRange} />
    </div>
  );
}
