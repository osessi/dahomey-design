"use client";

/**
 * Category Grid Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CategoryGridBlock } from "@/registry/dahomey/reactframe/category-grid-block/category-grid-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <CategoryGridBlock />
    </div>
  );
}
