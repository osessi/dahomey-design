"use client";

/**
 * Ridge footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RidgeFooter } from "@/registry/dahomey/hairline/ridge-footer";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<RidgeFooter
  wordmark="Cairn"
  tagline="Trail maps that work with no signal."
  contact={{ label: "hello@cairn.app", href: "mailto:hello@cairn.app" }}
  columns={[{ title: "App", links: [{ label: "Offline maps", href: "/maps" }] }]}
  legal="© 2026 Cairn Maps"
/>
    </div>
  );
}
