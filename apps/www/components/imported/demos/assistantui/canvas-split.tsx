"use client";

/**
 * Canvas demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CanvasSplitDemo } from "@/registry/dahomey/assistantui/previews/canvas-split";
import { DemoStage } from "@/registry/dahomey/assistantui/previews/demo-stage";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 560, height: 380 }}>
      <DemoStage>
        <CanvasSplitDemo />
      </DemoStage>
    </div>
  );
}
