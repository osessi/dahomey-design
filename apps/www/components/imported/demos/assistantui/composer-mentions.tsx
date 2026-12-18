"use client";

/**
 * composer-mentions demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ComposerMentionsDemo } from "@/registry/dahomey/assistantui/previews/composer-mentions";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 560, height: 380 }}>
      <ComposerMentionsDemo />
    </div>
  );
}
