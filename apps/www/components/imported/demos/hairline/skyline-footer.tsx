"use client";

/**
 * Skyline footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SkylineFooter } from "@/registry/dahomey/hairline/skyline-footer";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SkylineFooter
  brand="Veridian"
  tagline="Managed Postgres with a read replica in every region."
  action={{ label: "Start for free", href: "/signup" }}
  columns={[{ title: "Product", links: [{ label: "Pricing", href: "/pricing" }] }]}
  legal="© 2026 Veridian Inc."
/>
    </div>
  );
}
