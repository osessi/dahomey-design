"use client";

/**
 * Feature Voting Board demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FeatureVotingBoard } from "@/registry/dahomey/reactframe/feature-voting-board/feature-voting-board";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <FeatureVotingBoard />
    </div>
  );
}
