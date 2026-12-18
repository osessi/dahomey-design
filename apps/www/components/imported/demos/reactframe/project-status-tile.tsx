"use client";

/**
 * Project Status Tile demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProjectStatusTile } from "@/registry/dahomey/reactframe/project-status-tile/project-status-tile";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ProjectStatusTile />
    </div>
  );
}
