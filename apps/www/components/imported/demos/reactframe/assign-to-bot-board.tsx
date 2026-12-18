"use client";

/**
 * Assign to Bot Board demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AssignToBotBoard } from "@/registry/dahomey/reactframe/assign-to-bot-board/assign-to-bot-board";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <AssignToBotBoard />
    </div>
  );
}
