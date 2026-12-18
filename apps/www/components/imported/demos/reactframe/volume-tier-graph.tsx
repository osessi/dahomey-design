"use client";

/**
 * Volume Tier Graph demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VolumeTierGraph } from "@/registry/dahomey/reactframe/volume-tier-graph/volume-tier-graph";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <VolumeTierGraph />
    </div>
  );
}
