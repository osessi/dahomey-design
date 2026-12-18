"use client";

import { AgentGraph } from "@/components/ui/knowns/agent-graph/agent-graph";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun();
  return (
    <div className="w-[920px]">
      <AgentGraph run={run} layout="center" header="Graphe des agents" height={460} touch="scroll" />
    </div>
  );
}
