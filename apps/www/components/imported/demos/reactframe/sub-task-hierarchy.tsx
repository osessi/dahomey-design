"use client";

/**
 * Sub-task Hierarchy demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SubTaskHierarchy } from "@/registry/dahomey/reactframe/sub-task-hierarchy/sub-task-hierarchy";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <SubTaskHierarchy />
    </div>
  );
}
