"use client";

/**
 * Featured Categories Banner demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FeaturedCategoriesBanner } from "@/registry/dahomey/reactframe/featured-categories-banner/featured-categories-banner";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <FeaturedCategoriesBanner />
    </div>
  );
}
