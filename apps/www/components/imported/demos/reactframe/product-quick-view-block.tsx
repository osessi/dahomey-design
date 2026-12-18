"use client";

/**
 * Product Quick View Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductQuickViewBlock } from "@/registry/dahomey/reactframe/product-quick-view-block/product-quick-view-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductQuickViewBlock />
    </div>
  );
}
