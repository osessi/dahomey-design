"use client";

/**
 * Sticky Notes Wall demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StickyNotesWall } from "@/registry/dahomey/reactframe/sticky-notes-wall/sticky-notes-wall";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <StickyNotesWall />
    </div>
  );
}
