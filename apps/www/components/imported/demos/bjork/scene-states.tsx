"use client";

/**
 * Scene states demo, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Scene from "@/registry/dahomey/bjork/previews/interactive/scene-states";

export default function Preview() {
  return (
    <div style={{ width: 560, maxWidth: "100%", height: 420, display: "flex" }}>
      <Scene />
    </div>
  );
}
