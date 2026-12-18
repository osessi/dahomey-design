"use client";

/**
 * Token bucket demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TokenBucket } from "@/registry/dahomey/hairline/token-bucket";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TokenBucket limit={60} remaining={42} refillPerSecond={1} />
    </div>
  );
}
