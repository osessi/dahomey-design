"use client";

/**
 * Sticky Add to Cart Bar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StickyAddToCartBar } from "@/registry/dahomey/reactframe/sticky-add-to-cart-bar/sticky-add-to-cart-bar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <StickyAddToCartBar />
    </div>
  );
}
