"use client";

/**
 * Insight Digest Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InsightDigestCard } from "@/registry/dahomey/reactframe/insight-digest-card/insight-digest-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <InsightDigestCard />
    </div>
  );
}
