"use client";

/**
 * Lifetime Deal Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LifetimeDealCard } from "@/registry/dahomey/reactframe/lifetime-deal-card/lifetime-deal-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <LifetimeDealCard />
    </div>
  );
}
