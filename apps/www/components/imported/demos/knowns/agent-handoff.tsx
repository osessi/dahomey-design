"use client";

/**
 * Agent handoff demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentHandoff } from "@/registry/dahomey/knowns/agent-handoff/agent-handoff";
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
