"use client";

/**
 * Chat History Sidebar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChatHistorySidebar } from "@/registry/dahomey/reactframe/chat-history-sidebar/chat-history-sidebar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ChatHistorySidebar />
    </div>
  );
}
