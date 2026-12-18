"use client";

/**
 * Gaufre de 100 cases demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphWaffle } from "@/registry/dahomey/mdxcn/graph-waffle/graph-waffle";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphWaffle caption="73 tests verts sur 100" title="COUVERTURE" value="73%" />
    </div>
  );
}
