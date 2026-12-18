"use client";

/**
 * Glass Music Player demo, from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Component from "@/registry/dahomey/aicanvas/glass-music-player";

export default function Preview() {
  return (
    <div data-theme="dark" data-card-theme="dark" className="dark bg-surface-2 text-foreground" style={{ width: 600, height: 420 }}>
      <Component />
    </div>
  );
}
