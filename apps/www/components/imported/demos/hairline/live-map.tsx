"use client";

/**
 * Live map demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiveMap } from "@/registry/dahomey/hairline/live-map";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<LiveMap
  pings={[
    { id: 1, lat: 38.7, lon: -9.1, label: "New signup", detail: "Lisbon, Portugal" },
    { id: 2, lat: 35.7, lon: 139.7, label: "New signup", detail: "Tokyo, Japan" },
  ]}
/>
    </div>
  );
}
