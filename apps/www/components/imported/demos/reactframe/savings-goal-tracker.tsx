"use client";

/**
 * Savings Goal Tracker demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SavingsGoalTracker } from "@/registry/dahomey/reactframe/savings-goal-tracker/savings-goal-tracker";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <SavingsGoalTracker />
    </div>
  );
}
