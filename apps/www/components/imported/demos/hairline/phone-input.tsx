"use client";

/**
 * Phone input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PhoneInput } from "@/registry/dahomey/hairline/phone-input";
import "./_sounds";

import { stub } from "../stub";

const setE164 = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PhoneInput
  label="Mobile number"
  defaultCountry="US"
  onChange={(phone) => {
    if (phone.valid) setE164(phone.e164);
  }}
/>
    </div>
  );
}
