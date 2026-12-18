"use client";

/**
 * Goal vs Outcome Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GoalVsOutcomeCard } from "@/registry/dahomey/reactframe/goal-vs-outcome-card/goal-vs-outcome-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <GoalVsOutcomeCard />
    </div>
  );
}
