"use client";

/**
 * Monolith footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MonolithFooter } from "@/registry/dahomey/hairline/monolith-footer";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<MonolithFooter
  wordmark="Kern"
  tagline="Servo motors and drives for robot arms."
  contact={{ label: "sales@kern.tech", href: "mailto:sales@kern.tech" }}
  columns={[{ title: "Products", links: [{ label: "Servo motors", href: "/motors" }] }]}
  legal="© 2026 Kern Motion GmbH"
/>
    </div>
  );
}
