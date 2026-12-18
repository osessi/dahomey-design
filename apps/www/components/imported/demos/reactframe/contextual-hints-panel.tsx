"use client";

/**
 * Contextual Hints Panel demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContextualHintsPanel } from "@/registry/dahomey/reactframe/contextual-hints-panel/contextual-hints-panel";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ContextualHintsPanel />
    </div>
  );
}
