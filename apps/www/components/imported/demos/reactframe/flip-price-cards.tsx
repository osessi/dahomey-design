"use client";

/**
 * Flip Price Cards demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FlipPriceCards } from "@/registry/dahomey/reactframe/flip-price-cards/flip-price-cards";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <FlipPriceCards />
    </div>
  );
}
