"use client";

/**
 * Lock Toggle, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { LockToggle } from "../../motion/lock-toggle";
import { useAutoplay } from "./autoplay";

export function LockTogglePreview() {
  const [locked, setLocked] = useState(true);
  const stage = useAutoplay(() => setLocked((value) => !value), 1600);

  return (
    <div {...stage}>
      <LockToggle sound locked={locked} onLockedChange={setLocked} />
    </div>
  );
}
