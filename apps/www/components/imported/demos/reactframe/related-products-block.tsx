"use client";

/**
 * Related Products Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RelatedProductsBlock } from "@/registry/dahomey/reactframe/related-products-block/related-products-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <RelatedProductsBlock />
    </div>
  );
}
