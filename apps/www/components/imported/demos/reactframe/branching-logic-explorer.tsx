"use client";

/**
 * Branching Logic Explorer demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BranchingLogicExplorer } from "@/registry/dahomey/reactframe/branching-logic-explorer/branching-logic-explorer";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <BranchingLogicExplorer />
    </div>
  );
}
