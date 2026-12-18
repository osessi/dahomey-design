"use client";

/**
 * Date range picker demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: the last thirty days.
import { useState } from "react";
import { DateRangePicker } from "@/registry/dahomey/hairline/date-range-picker";

const DAY = 86_400_000;

export default function Demo() {
  const [today] = useState(() => new Date());
  const [range, setRange] = useState(() => ({ start: new Date(today.getTime() - 29 * DAY), end: today }));
  return <DateRangePicker value={range} onValueChange={setRange} max={today} align="end" />;
}
