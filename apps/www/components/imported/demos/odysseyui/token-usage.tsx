"use client";

/**
 * Consommation de jetons demo, from Odyssey UI (https://odysseyui.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TokenUsage } from "@/registry/dahomey/odysseyui/ai/token-usage";

// Odyssey UI's docs demo.
export default function Preview() {
  return (
    <div className="flex w-full items-center justify-center p-8">
      <TokenUsage />
    </div>
  );
}
