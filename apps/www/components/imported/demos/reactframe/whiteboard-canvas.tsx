"use client";

/**
 * Whiteboard Canvas demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WhiteboardCanvas } from "@/registry/dahomey/reactframe/whiteboard-canvas/whiteboard-canvas";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <WhiteboardCanvas />
    </div>
  );
}
