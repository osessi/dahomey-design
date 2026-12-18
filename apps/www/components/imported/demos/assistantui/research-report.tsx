"use client";

/**
 * Research report demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ResearchReportDemo } from "@/registry/dahomey/assistantui/previews/research-report";
import { DemoStage } from "@/registry/dahomey/assistantui/previews/demo-stage";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 380, height: 300 }}>
      <DemoStage>
        <ResearchReportDemo />
      </DemoStage>
    </div>
  );
}
