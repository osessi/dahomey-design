"use client";

/**
 * Bot Template Showcase demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BotTemplateShowcase } from "@/registry/dahomey/reactframe/bot-template-showcase/bot-template-showcase";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <BotTemplateShowcase />
    </div>
  );
}
