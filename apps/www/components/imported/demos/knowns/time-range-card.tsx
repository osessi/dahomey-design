"use client";

/**
 * Time range card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TimeRangeCard } from "@/registry/dahomey/knowns/blocks/schedule/time-range-card";

export default function Demo() {
  const [range, setRange] = useState({ start: 9 * 60, end: 11 * 60 });
  return (
    <div className="w-[420px]">
      <TimeRangeCard title="Plage de concentration" description="Jeudi 3 décembre" value={range} onValueChange={setRange} min={7 * 60} max={21 * 60} hourCycle="24" onApply={() => {}} onCancel={() => {}} />
    </div>
  );
}
