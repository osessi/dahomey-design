"use client";

/**
 * Release train demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReleaseTrain } from "@/registry/dahomey/hairline/release-train";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ReleaseTrain
  stages={[
    { key: "staging", label: "Staging", version: "v1.42.0" },
    { key: "production", label: "Production", version: "v1.41.2" },
  ]}
/>
    </div>
  );
}
