"use client";

/**
 * Agent lanes demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentLanes } from "@/registry/dahomey/knowns/agent-lanes/agent-lanes";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun({ loop: 6 });
  return (
    <div className="w-[920px]">
      <AgentLanes run={run} window={20_000} header="Agents" />
    </div>
  );
}
