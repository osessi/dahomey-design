"use client";

/**
 * Jiggle Grid demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { JiggleGrid } from "@/registry/dahomey/uibrik/jiggle-grid/jiggle-grid";

export default function Preview() {
  return (
    <>
    <JiggleGrid
      tileSize={60}
      jiggle={2}
      holdDelay={450}
      bounce={0.2}
      radius={16}
      removable
      toolbar
      defaultEditing={false}
      onSelect={(item) => {}}
    />
    </>
  );
}
