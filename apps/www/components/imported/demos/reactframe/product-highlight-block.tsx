"use client";

/**
 * Product Highlight Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductHighlightBlock } from "@/registry/dahomey/reactframe/product-highlight-block/product-highlight-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductHighlightBlock />
    </div>
  );
}
