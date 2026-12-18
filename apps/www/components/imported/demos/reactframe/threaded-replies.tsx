"use client";

/**
 * Threaded Replies demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThreadedReplies } from "@/registry/dahomey/reactframe/threaded-replies/threaded-replies";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ThreadedReplies />
    </div>
  );
}
