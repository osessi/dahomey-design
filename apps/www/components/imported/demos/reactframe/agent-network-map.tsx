"use client";

/**
 * Agent Network Map demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentNetworkMap } from "@/registry/dahomey/reactframe/agent-network-map/agent-network-map";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <AgentNetworkMap />
    </div>
  );
}
