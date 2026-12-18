"use client";

/**
 * Fluted footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FlutedFooter } from "@/registry/dahomey/hairline/fluted-footer";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<FlutedFooter
  wordmark="Lumen"
  tagline="Product renders in the browser, lit and ready to post in seconds."
  contact={{ label: "hello@lumen.app", href: "mailto:hello@lumen.app" }}
  columns={[{ title: "Product", links: [{ label: "Pricing", href: "/pricing" }] }]}
  legal="© 2026 Lumen Labs"
/>
    </div>
  );
}
