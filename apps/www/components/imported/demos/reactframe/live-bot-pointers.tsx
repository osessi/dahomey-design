"use client";

/**
 * Live Bot Pointers demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiveBotPointers } from "@/registry/dahomey/reactframe/live-bot-pointers/live-bot-pointers";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <LiveBotPointers />
    </div>
  );
}
