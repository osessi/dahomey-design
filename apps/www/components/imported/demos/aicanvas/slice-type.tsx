"use client";

/**
 * Slice Type demo, from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Component from "@/registry/dahomey/aicanvas/slice-type";

export default function Preview() {
  return (
    <div data-theme="dark" data-card-theme="dark" className="dark bg-surface-2 text-foreground" style={{ width: 760, height: 440 }}>
      <Component />
    </div>
  );
}
