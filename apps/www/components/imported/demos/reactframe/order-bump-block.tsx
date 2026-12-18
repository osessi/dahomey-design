"use client";

/**
 * Order Bump Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrderBumpBlock } from "@/registry/dahomey/reactframe/order-bump-block/order-bump-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <OrderBumpBlock />
    </div>
  );
}
