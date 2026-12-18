"use client";

/**
 * Rating Summary Breakdown demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RatingSummaryBreakdown } from "@/registry/dahomey/reactframe/rating-summary-breakdown/rating-summary-breakdown";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <RatingSummaryBreakdown />
    </div>
  );
}
