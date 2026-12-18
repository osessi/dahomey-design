"use client";

/**
 * Citation demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a sentence with two sources.
import { Citation } from "@/registry/dahomey/hairline/citation";
import "./_sounds";

export default function Demo() {
  return (
    <p className="max-w-[440px] text-[15px] leading-relaxed text-foreground">
      L&apos;API Custom Highlight colore des plages de texte sans toucher au DOM
      <Citation index={1} source={{ title: "CSS Custom Highlight API", url: "https://developer.mozilla.org/docs/Web/API/CSS_Custom_Highlight_API", snippet: "Styles arbitrary text ranges without adding elements to the DOM." }} />, et les
      navigateurs récents la prennent tous en charge
      <Citation index={2} source={{ title: "Baseline 2025", url: "https://web.dev/baseline", snippet: "Available across the latest browsers since 2025." }} />.
    </p>
  );
}
