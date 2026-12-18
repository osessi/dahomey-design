"use client";

/**
 * Search in conversation demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ConversationSearchDemo } from "@/registry/dahomey/assistantui/previews/conversation-search";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 560, height: 380 }}>
      <ConversationSearchDemo />
    </div>
  );
}
