"use client";

/**
 * À la Carte Plan Builder demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ALaCartePlanBuilder } from "@/registry/dahomey/reactframe/a-la-carte-plan-builder/a-la-carte-plan-builder";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <ALaCartePlanBuilder />
    </div>
  );
}
