"use client";

/**
 * A/B Test Result Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AbTestResultCard } from "@/registry/dahomey/reactframe/ab-test-result-card/ab-test-result-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <AbTestResultCard />
    </div>
  );
}
