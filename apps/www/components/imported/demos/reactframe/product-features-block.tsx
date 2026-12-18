"use client";

/**
 * Product Features Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProductFeaturesBlock } from "@/registry/dahomey/reactframe/product-features-block/product-features-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ProductFeaturesBlock />
    </div>
  );
}
