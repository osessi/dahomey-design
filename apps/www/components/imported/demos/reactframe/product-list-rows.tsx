"use client";

/**
 * Product List View (Rows) demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductListRows } from "@/registry/dahomey/reactframe/product-list-rows/product-list-rows";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductListRows />
    </div>
  );
}
