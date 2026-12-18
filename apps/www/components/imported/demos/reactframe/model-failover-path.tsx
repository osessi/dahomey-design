"use client";

/**
 * Model Failover Path demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ModelFailoverPath } from "@/registry/dahomey/reactframe/model-failover-path/model-failover-path";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <ModelFailoverPath />
    </div>
  );
}
