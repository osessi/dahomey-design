"use client";

/**
 * Cookie banner demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: the banner kept inside the card (strategy absolute), never saved between visits.
import { CookieBanner } from "@/registry/dahomey/hairline/cookie-banner";

// A fresh key per page load: the banner shows every time.
const KEY = `demo-cookies-${Date.now()}`;

export default function Demo() {
  return (
    <div className="relative h-[300px] w-[520px] max-w-full">
      <CookieBanner policyHref="#" strategy="absolute" position="bottom-center" storageKey={KEY} />
    </div>
  );
}
