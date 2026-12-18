"use client";

/**
 * Time Off Request Panel demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TimeOffRequestPanel } from "@/registry/dahomey/reactframe/time-off-request-panel/time-off-request-panel";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <TimeOffRequestPanel />
    </div>
  );
}
