"use client";

/**
 * Operations Command Deck demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OperationsCommandDeck } from "@/registry/dahomey/reactframe/operations-command-deck/operations-command-deck";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <OperationsCommandDeck />
    </div>
  );
}
