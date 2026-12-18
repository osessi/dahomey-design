"use client";

/**
 * Upsell / Cross-sell Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UpsellCrossSellBlock } from "@/registry/dahomey/reactframe/upsell-cross-sell-block/upsell-cross-sell-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <UpsellCrossSellBlock />
    </div>
  );
}
