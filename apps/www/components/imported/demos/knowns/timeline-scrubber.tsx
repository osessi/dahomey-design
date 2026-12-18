"use client";

/**
 * Timeline Scrubber demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TimelineScrubber } from "@/registry/dahomey/knowns/timeline-scrubber/timeline-scrubber";

const hourText = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")} h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

export default function Demo() {
  const [value, setValue] = useState(25.5);
  return (
    <div className="w-[600px] rounded-xl bg-card p-6">
      <TimelineScrubber label="Heure de la nuit" min={22} max={31} step={0.25} tickEvery={1} formatTick={(h) => String(Math.floor(h) % 24).padStart(2, "0")} formatValue={hourText} value={value} onValueChange={setValue} />
    </div>
  );
}
