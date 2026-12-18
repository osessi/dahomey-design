"use client";

/**
 * Product Filters Sidebar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductFiltersSidebar } from "@/registry/dahomey/reactframe/product-filters-sidebar/product-filters-sidebar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductFiltersSidebar />
    </div>
  );
}
