"use client";

/**
 * Tarifs à formule surélevée demo, from Odyssey UI (https://odysseyui.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Pricing3 from "@/registry/dahomey/odysseyui/pricings/pricing-3";

// Odyssey UI's docs demo: the component with its own plans.
export default function Preview() {
  return (
    <div className="w-full max-w-5xl px-4 py-6">
      <Pricing3 />
    </div>
  );
}
