"use client";

/**
 * Low Stock Urgency Badge demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LowStockUrgencyBadge } from "@/registry/dahomey/reactframe/low-stock-urgency-badge/low-stock-urgency-badge";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <LowStockUrgencyBadge />
    </div>
  );
}
