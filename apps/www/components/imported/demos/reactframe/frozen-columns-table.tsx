"use client";

/**
 * Frozen Columns Table demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrozenColumnsTable } from "@/registry/dahomey/reactframe/frozen-columns-table/frozen-columns-table";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <FrozenColumnsTable />
    </div>
  );
}
