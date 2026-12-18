"use client";

/**
 * Sound Kit demo, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SoundKitPreview } from "@/registry/dahomey/beui/previews/sounds/sound-kit.preview";

export default function Preview() {
  return (
    <div style={{ width: 640, maxWidth: "100%" }}>
      <SoundKitPreview />
    </div>
  );
}
