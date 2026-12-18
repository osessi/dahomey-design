"use client";

/**
 * Dashed Line demo, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The preview of GooseUI's docs page for Dashed Line (app/[locale]/(docs)/docs/effects/dashed-line/page.tsx).
import { DashedLine } from "@/registry/dahomey/gooseui/effects/dashed-line";

export default function DashedLinePreview() {
  return (
    <div className="flex flex-col items-center gap-8 px-8 py-16" style={{ width: 420, maxWidth: "100%" }}>
      <DashedLine animated />
      <DashedLine animated direction="reverse" speed={40} className="text-primary" thickness={2} />
      <DashedLine animated fade={30} dash={2} gap={6} thickness={2} />
    </div>
  );
}
