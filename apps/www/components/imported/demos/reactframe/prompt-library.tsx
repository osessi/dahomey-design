"use client";

/**
 * Prompt Library Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PromptLibrary } from "@/registry/dahomey/reactframe/prompt-library/prompt-library";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <PromptLibrary />
    </div>
  );
}
