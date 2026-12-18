"use client";

/**
 * Chronomètre demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphTimer } from "@/registry/dahomey/mdxcn/graph-timer/graph-timer";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphTimer kind="elapsed" title="INCIDENT">
        <p>2026-08-27T08:00:00Z — api</p>
      </GraphTimer>
    </div>
  );
}
