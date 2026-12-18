"use client";

/**
 * Notification Bell, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { NotificationBell } from "../../motion/notification-bell";
import { useAutoplay } from "./autoplay";

export function NotificationBellPreview() {
  const [count, setCount] = useState(0);
  // A few arrive, then they are read and the badge clears.
  const stage = useAutoplay(() => setCount((value) => (value < 3 ? value + 1 : 0)), 1400);

  return (
    <div {...stage}>
      <NotificationBell sound count={count} onCountChange={setCount} />
    </div>
  );
}
