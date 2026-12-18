"use client";

/**
 * Waitlist demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Waitlist } from "@/registry/dahomey/hairline/waitlist";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Waitlist
  product="Relay"
  onJoin={(email) => fetch("/api/waitlist", { method: "POST", body: JSON.stringify({ email }) }).then((r) => r.json())}
/>
    </div>
  );
}
