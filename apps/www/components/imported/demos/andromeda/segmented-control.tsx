"use client";

/**
 * SegmentedControl demo, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Demo from "@/registry/dahomey/andromeda/demos/segmented-control";

export default function Preview() {
  return (
    <div style={{ width: 520, minHeight: 340, display: "grid", placeItems: "center", padding: 24, fontFamily: "var(--font-mono)" }}>
      <Demo />
    </div>
  );
}
