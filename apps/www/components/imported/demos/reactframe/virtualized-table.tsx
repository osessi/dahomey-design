"use client";

/**
 * Virtualized Table demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VirtualizedTable } from "@/registry/dahomey/reactframe/virtualized-table/virtualized-table";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <VirtualizedTable />
    </div>
  );
}
