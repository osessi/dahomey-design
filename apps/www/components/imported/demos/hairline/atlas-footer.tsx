"use client";

/**
 * Atlas footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AtlasFooter } from "@/registry/dahomey/hairline/atlas-footer";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<AtlasFooter
  brand="Helios"
  tagline="Take payments in 48 countries."
  action={{ label: "Open an account", href: "/signup" }}
  columns={[{ title: "Platform", links: [{ label: "Payments", href: "/payments" }] }]}
  legal="© 2026 Helios Financial Inc."
/>
    </div>
  );
}
