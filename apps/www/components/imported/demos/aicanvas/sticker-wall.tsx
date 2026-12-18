"use client";

/**
 * Sticker Wall demo, from AI Canvas (https://aicanvas.me).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Component from "@/registry/dahomey/aicanvas/sticker-wall";

export default function Preview() {
  return (
    <div style={{ width: 720, height: 520 }}>
      <Component />
    </div>
  );
}
