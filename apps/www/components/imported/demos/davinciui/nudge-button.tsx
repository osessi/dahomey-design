"use client";

/**
 * Bouton à anneaux depuis le pointeur demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NudgeButton } from "@/registry/dahomey/davinciui/nudge-button";

// DavinciUI's preview: centred, theme-aware, no demo chrome.
export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden px-6" style={{ containerType: "inline-size" }}>
      <NudgeButton>ESSAYER</NudgeButton>
    </div>
  );
}
