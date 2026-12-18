"use client";

/**
 * Mute Toggle, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { MuteToggle } from "../../motion/mute-toggle";
import { useAutoplay } from "./autoplay";

export function MuteTogglePreview() {
  const [muted, setMuted] = useState(false);
  const stage = useAutoplay(() => setMuted((value) => !value), 1600);

  return (
    <div {...stage}>
      <MuteToggle sound muted={muted} onMutedChange={setMuted} />
    </div>
  );
}
