"use client";

/**
 * Signature pad demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SignaturePad } from "@/registry/dahomey/hairline/signature-pad";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SignaturePad
  name="Mira Okafor"
  onSign={({ svg, signedAt }) => fetch("/api/contract/sign", { method: "POST", body: JSON.stringify({ svg, signedAt }) })}
/>
    </div>
  );
}
