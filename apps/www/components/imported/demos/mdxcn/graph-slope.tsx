"use client";

/**
 * Pente entre deux dates demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphSlope } from "@/registry/dahomey/mdxcn/graph-slope/graph-slope";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphSlope fromLabel="2025" palette="duo" title="AUDIENCE" toLabel="2026">
        <ul>
          <li>visites: 8200 → 12400</li>
          <li>copies: 5100 → 4100</li>
          <li>installations: 640 → 860</li>
        </ul>
      </GraphSlope>
    </div>
  );
}
