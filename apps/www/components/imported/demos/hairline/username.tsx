"use client";

/**
 * Username demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Username } from "@/registry/dahomey/hairline/username";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Username
  check={(name, signal) => fetch(`/api/usernames/${name}`, { signal }).then((r) => r.json())}
  onClaim={(name) => fetch("/api/me/username", { method: "PUT", body: JSON.stringify({ name }) })}
/>
    </div>
  );
}
