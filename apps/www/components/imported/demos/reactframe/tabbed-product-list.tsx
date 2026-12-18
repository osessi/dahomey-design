"use client";

/**
 * Tabbed Product List demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TabbedProductList } from "@/registry/dahomey/reactframe/tabbed-product-list/tabbed-product-list";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <TabbedProductList />
    </div>
  );
}
