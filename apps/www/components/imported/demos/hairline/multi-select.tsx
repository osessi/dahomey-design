"use client";

/**
 * Multi-select demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MultiSelect } from "@/registry/dahomey/hairline/multi-select";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<MultiSelect label="Status" defaultValue={["open"]} options={[
  { value: "open", label: "Open" },
  { value: "pending", label: "Pending" },
  { value: "closed", label: "Closed" },
]} />
    </div>
  );
}
