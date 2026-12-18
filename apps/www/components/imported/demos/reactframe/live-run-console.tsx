"use client";

/**
 * Live Run Console demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiveRunConsole } from "@/registry/dahomey/reactframe/live-run-console/live-run-console";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <LiveRunConsole />
    </div>
  );
}
