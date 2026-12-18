"use client";

/**
 * Time overlap demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TimeOverlap } from "@/registry/dahomey/hairline/time-overlap";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TimeOverlap
  people={[
    { id: "mira", name: "Mira", timeZone: "Europe/Lisbon" },
    { id: "daniel", name: "Daniel", timeZone: "America/New_York", hours: [8, 17] },
  ]}
  onValueChange={(start) => console.log(start)}
/>
    </div>
  );
}
