"use client";

/**
 * Privacy mask demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PrivacyMask } from "@/registry/dahomey/hairline/privacy-mask";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PrivacyMask
  label="Stripe secret key"
  value="sk_live_51M0x7K2eZvKYlo2CL8"
  autoHideMs={6000}
/>
    </div>
  );
}
