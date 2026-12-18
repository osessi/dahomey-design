"use client";

/**
 * Execution Detail View demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExecutionDetailView } from "@/registry/dahomey/reactframe/execution-detail-view/execution-detail-view";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ExecutionDetailView />
    </div>
  );
}
