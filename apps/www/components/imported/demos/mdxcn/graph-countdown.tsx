"use client";

/**
 * Compte à rebours demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphCountdown } from "@/registry/dahomey/mdxcn/graph-countdown/graph-countdown";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphCountdown title="LANCEMENT">
        2027-01-15T09:00:00Z — avant la 2.0
      </GraphCountdown>
    </div>
  );
}
