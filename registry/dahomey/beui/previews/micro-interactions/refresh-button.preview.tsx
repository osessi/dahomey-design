"use client";

/**
 * Refresh Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RefreshButton } from "../../motion/refresh-button";
import { useAutoplay } from "./autoplay";

export function RefreshButtonPreview() {
  const stage = useAutoplay(() => stage.ref.current?.querySelector("button")?.click(), 1500);

  return (
    <div {...stage}>
      <RefreshButton sound />
    </div>
  );
}
