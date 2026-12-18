"use client";

/**
 * Product Comparison Table demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductComparisonTable } from "@/registry/dahomey/reactframe/product-comparison-table/product-comparison-table";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductComparisonTable />
    </div>
  );
}
