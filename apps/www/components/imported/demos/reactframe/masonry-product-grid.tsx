"use client";

/**
 * Masonry Product Grid demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MasonryProductGrid } from "@/registry/dahomey/reactframe/masonry-product-grid/masonry-product-grid";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <MasonryProductGrid />
    </div>
  );
}
