"use client";

/**
 * Free Shipping Progress Bar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FreeShippingProgressBar } from "@/registry/dahomey/reactframe/free-shipping-progress-bar/free-shipping-progress-bar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <FreeShippingProgressBar />
    </div>
  );
}
