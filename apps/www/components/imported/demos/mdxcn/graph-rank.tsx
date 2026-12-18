"use client";

/**
 * Classement en barres demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphRank } from "@/registry/dahomey/mdxcn/graph-rank/graph-rank";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphRank title="PAGES">
        <ul>
          <li>12400 /docs</li>
          <li>4100 /installation</li>
          <li>860 /graphiques</li>
          <li>420 /classement</li>
        </ul>
      </GraphRank>
    </div>
  );
}
