"use client";

/**
 * composer-slash demo, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ComposerSlashDemo } from "@/registry/dahomey/assistantui/previews/composer-slash";

export default function Preview() {
  return (
    <div className="flex items-center justify-center" style={{ width: 560, height: 380 }}>
      <ComposerSlashDemo />
    </div>
  );
}
