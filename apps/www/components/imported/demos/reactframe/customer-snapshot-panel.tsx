"use client";

/**
 * Customer Snapshot Panel demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CustomerSnapshotPanel } from "@/registry/dahomey/reactframe/customer-snapshot-panel/customer-snapshot-panel";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <CustomerSnapshotPanel />
    </div>
  );
}
