"use client";

/**
 * Page outline demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PageOutline } from "@/registry/dahomey/hairline/page-outline";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PageOutline
  items={[
    { id: "overview", title: "Overview", level: 2 },
    { id: "architecture", title: "Architecture", level: 2 },
    { id: "springs", title: "Spring runner", level: 3 },
    { id: "deployment", title: "Deployment", level: 2 },
  ]}
/>
    </div>
  );
}
