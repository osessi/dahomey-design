"use client";

/**
 * Select demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Select } from "@/registry/dahomey/hairline/select";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Select label="Timezone" defaultValue="europe-london" options={[
  { value: "europe-london", label: "London" },
  { value: "america-new-york", label: "New York" },
]} />
    </div>
  );
}
