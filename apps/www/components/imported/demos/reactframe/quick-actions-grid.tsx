"use client";

/**
 * Quick Actions Grid demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuickActionsGrid } from "@/registry/dahomey/reactframe/quick-actions-grid/quick-actions-grid";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <QuickActionsGrid />
    </div>
  );
}
