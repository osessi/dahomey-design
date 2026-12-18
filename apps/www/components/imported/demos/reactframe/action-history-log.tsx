"use client";

/**
 * Action History Log demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ActionHistoryLog } from "@/registry/dahomey/reactframe/action-history-log/action-history-log";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <ActionHistoryLog />
    </div>
  );
}
