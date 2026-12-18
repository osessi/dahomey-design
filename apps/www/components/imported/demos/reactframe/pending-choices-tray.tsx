"use client";

/**
 * Pending Choices Tray demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PendingChoicesTray } from "@/registry/dahomey/reactframe/pending-choices-tray/pending-choices-tray";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <PendingChoicesTray />
    </div>
  );
}
