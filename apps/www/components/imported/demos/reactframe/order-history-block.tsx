"use client";

/**
 * Order History Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrderHistoryBlock } from "@/registry/dahomey/reactframe/order-history-block/order-history-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <OrderHistoryBlock />
    </div>
  );
}
