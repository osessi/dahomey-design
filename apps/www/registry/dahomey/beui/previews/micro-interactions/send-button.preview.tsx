"use client";

/**
 * Send Button, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SendButton } from "../../motion/send-button";
import { useAutoplay } from "./autoplay";

export function SendButtonPreview() {
  const stage = useAutoplay(() => stage.ref.current?.querySelector("button")?.click(), 1500);

  return (
    <div {...stage}>
      <SendButton sound />
    </div>
  );
}
