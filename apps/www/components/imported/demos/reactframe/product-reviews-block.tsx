"use client";

/**
 * Product Reviews Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductReviewsBlock } from "@/registry/dahomey/reactframe/product-reviews-block/product-reviews-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductReviewsBlock />
    </div>
  );
}
