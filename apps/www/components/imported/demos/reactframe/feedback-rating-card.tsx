"use client";

/**
 * Feedback Rating Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FeedbackRatingCard } from "@/registry/dahomey/reactframe/feedback-rating-card/feedback-rating-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <FeedbackRatingCard />
    </div>
  );
}
