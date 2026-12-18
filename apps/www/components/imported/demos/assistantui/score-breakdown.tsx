"use client";

/**
 * Score breakdown demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScoreBreakdownDemo } from "@/registry/dahomey/assistantui/previews/score-breakdown";
import { DemoStage } from "@/registry/dahomey/assistantui/previews/demo-stage";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 380, height: 250 }}>
      <DemoStage>
        <ScoreBreakdownDemo />
      </DemoStage>
    </div>
  );
}
