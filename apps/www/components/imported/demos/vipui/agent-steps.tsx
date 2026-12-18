"use client";

/**
 * Étapes d'un agent demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentStep, AgentSteps } from "@/registry/dahomey/vipui/ui/agent-steps";

function AgentStepsDemo() {
  return (
    <AgentSteps
      status="running"
      label="Checking the documentation"
      detail="Step 2 of 3"
      className="w-full max-w-md"
    >
      <AgentStep
        title="Searched the component pages"
        description="Found 3 matches"
      />
      <AgentStep status="running" title="Reading the disclosure guide" />
      <AgentStep status="pending" title="Write the answer" />
    </AgentSteps>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Étapes d'un agent</h2>
      <AgentStepsDemo />
    </>
  );
}
