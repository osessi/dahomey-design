"use client";

/**
 * Download Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DownloadButton } from "../../motion/download-button";
import { useAutoplay } from "./autoplay";

export function DownloadButtonPreview() {
  // Presses while it is busy are ignored, so the loop waits for each run.
  const stage = useAutoplay(() => stage.ref.current?.querySelector("button")?.click(), 1500);

  return (
    <div {...stage}>
      <DownloadButton sound />
    </div>
  );
}
