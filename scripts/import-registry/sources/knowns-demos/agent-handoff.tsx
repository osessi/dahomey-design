"use client";

import { AgentHandoff } from "@/components/ui/knowns/agent-handoff/agent-handoff";
import { useScriptedRun } from "./_kit";

const VERBS: Record<string, string> = { recherche: "Recherche", analyse: "Analyse", redaction: "Rédige" };

export default function Demo() {
  const run = useScriptedRun({ loop: 6 });
  return (
    <div className="w-[920px]">
      <AgentHandoff run={run} order={["pilote", "recherche", "analyse", "redaction"]} verb={(agent) => VERBS[agent]} title="Relais" />
    </div>
  );
}
