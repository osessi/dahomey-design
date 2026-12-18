"use client";

/**
 * Spinner demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Spinner } from "@/registry/dahomey/hairline/spinner";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Spinner />
<Spinner variant="dots" size="md" label="Writing a reply" />
    </div>
  );
}
