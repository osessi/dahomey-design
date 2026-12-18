"use client";

/**
 * End of Run Summary demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EndOfRunSummary } from "@/registry/dahomey/reactframe/end-of-run-summary/end-of-run-summary";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <EndOfRunSummary />
    </div>
  );
}
