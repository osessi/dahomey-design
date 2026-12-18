"use client";

/**
 * Story Player demo, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StoryPlayerPreviewDemo } from "@/registry/dahomey/gooseui/previews/story-player";

export default function Preview() {
  return (
    <div style={{ width: 300, maxWidth: "100%" }}>
      <StoryPlayerPreviewDemo />
    </div>
  );
}
