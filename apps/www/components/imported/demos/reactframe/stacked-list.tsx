"use client";

/**
 * Stacked List demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StackedList } from "@/registry/dahomey/reactframe/stacked-list/stacked-list";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <StackedList />
    </div>
  );
}
