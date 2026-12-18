"use client";

/**
 * Expandable Row Table demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExpandableRowTable } from "@/registry/dahomey/reactframe/expandable-row-table/expandable-row-table";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ExpandableRowTable />
    </div>
  );
}
