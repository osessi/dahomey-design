"use client";

/**
 * Recently Viewed Products demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RecentlyViewedProducts } from "@/registry/dahomey/reactframe/recently-viewed-products/recently-viewed-products";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <RecentlyViewedProducts />
    </div>
  );
}
