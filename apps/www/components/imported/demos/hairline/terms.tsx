"use client";

/**
 * Terms demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Terms } from "@/registry/dahomey/hairline/terms";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Terms
  version="2026-10-21"
  sections={[{ id: "data", title: "Your data", tldr: "Your files stay yours.", body: <p>…</p> }]}
  onAccept={(version) => fetch("/api/terms/accept", { method: "POST", body: JSON.stringify({ version }) })}
/>
    </div>
  );
}
