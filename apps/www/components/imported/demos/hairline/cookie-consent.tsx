"use client";

/**
 * Cookie consent demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CookieConsent } from "@/registry/dahomey/hairline/cookie-consent";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<CookieConsent
  onSave={async (choices) => {
    document.cookie = `consent=${encodeURIComponent(JSON.stringify(choices))}; max-age=31536000; path=/; samesite=lax`;
  }}
/>
    </div>
  );
}
