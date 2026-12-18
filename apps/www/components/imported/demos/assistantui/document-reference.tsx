"use client";

/**
 * Document reference demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DocumentReferenceDemo } from "@/registry/dahomey/assistantui/previews/document-reference";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 380, height: 250 }}>
      <DocumentReferenceDemo />
    </div>
  );
}
