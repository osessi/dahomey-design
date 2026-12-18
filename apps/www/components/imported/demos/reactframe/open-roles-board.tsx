"use client";

/**
 * Open Roles Board Section demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OpenRolesBoard } from "@/registry/dahomey/reactframe/open-roles-board/open-roles-board";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 921 }}>
      <OpenRolesBoard />
    </div>
  );
}
