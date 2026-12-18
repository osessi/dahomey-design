"use client";

/**
 * Bot Roster Overview demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BotRosterOverview } from "@/registry/dahomey/reactframe/bot-roster-overview/bot-roster-overview";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <BotRosterOverview />
    </div>
  );
}
