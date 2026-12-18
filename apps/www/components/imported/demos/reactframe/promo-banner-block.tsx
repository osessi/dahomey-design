"use client";

/**
 * Promo Banner Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PromoBannerBlock } from "@/registry/dahomey/reactframe/promo-banner-block/promo-banner-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <PromoBannerBlock />
    </div>
  );
}
