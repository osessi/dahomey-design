"use client";

/**
 * Workflow canvas demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WorkflowCanvas } from "@/registry/dahomey/hairline/workflow-canvas";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<WorkflowCanvas width={460} height={180}
  nodes={[
    { id: "input", title: "Receive brief", x: 20, y: 50, status: "complete" },
    { id: "draft", title: "Create draft", x: 270, y: 50, status: "running", detail: "Preparing a first draft from the brief." },
  ]}
  edges={[{ id: "input-draft", from: "input", to: "draft" }]}
/>
    </div>
  );
}
