"use client";

/**
 * Grilles de cellules demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphCells } from "@/registry/dahomey/mdxcn/graph-cells/graph-cells";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphCells title="DEUX FAÇONS D'APPRENDRE">
        <ul>
          <li>par fragments: 1 0 1 0 0 / 0 1 0 1 0 / 1 0 0 0 1</li>
          <li>par un système: 1 1 1 1 1 / 1 1 1 1 1 / 1 1 1 1 1</li>
        </ul>
      </GraphCells>
    </div>
  );
}
