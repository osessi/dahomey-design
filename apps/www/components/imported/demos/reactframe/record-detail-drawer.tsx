"use client";

/**
 * Record Detail Drawer demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RecordDetailDrawer } from "@/registry/dahomey/reactframe/record-detail-drawer/record-detail-drawer";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <RecordDetailDrawer />
    </div>
  );
}
