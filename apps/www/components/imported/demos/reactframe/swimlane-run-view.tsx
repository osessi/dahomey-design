"use client";

/**
 * Swimlane Run View demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SwimlaneRunView } from "@/registry/dahomey/reactframe/swimlane-run-view/swimlane-run-view";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <SwimlaneRunView />
    </div>
  );
}
