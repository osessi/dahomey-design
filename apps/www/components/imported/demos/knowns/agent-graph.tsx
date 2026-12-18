"use client";

/**
 * Agent graph demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentGraph } from "@/registry/dahomey/knowns/agent-graph/agent-graph";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun();
  return (
    <div className="w-[920px]">
      <AgentGraph run={run} layout="center" header="Graphe des agents" height={460} touch="scroll" />
    </div>
  );
}
