"use client";

/**
 * Mid-run Nudge Bar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MidRunNudgeBar } from "@/registry/dahomey/reactframe/mid-run-nudge-bar/mid-run-nudge-bar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <MidRunNudgeBar />
    </div>
  );
}
