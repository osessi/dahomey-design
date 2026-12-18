"use client";

/**
 * Tile Flip Hero demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TileFlipHero } from "@/registry/dahomey/reactframe/tile-flip-hero/tile-flip-hero";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 921 }}>
      <TileFlipHero />
    </div>
  );
}
