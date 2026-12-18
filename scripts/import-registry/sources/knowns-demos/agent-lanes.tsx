"use client";

import { AgentLanes } from "@/components/ui/knowns/agent-lanes/agent-lanes";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun({ loop: 6 });
  return (
    <div className="w-[920px]">
      <AgentLanes run={run} window={20_000} header="Agents" />
    </div>
  );
}
