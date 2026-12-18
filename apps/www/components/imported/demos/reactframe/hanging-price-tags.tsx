"use client";

/**
 * Hanging Price Tags demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HangingPriceTags } from "@/registry/dahomey/reactframe/hanging-price-tags/hanging-price-tags";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <HangingPriceTags />
    </div>
  );
}
