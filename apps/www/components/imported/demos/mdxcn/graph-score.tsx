"use client";

/**
 * Notes en points demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphScore } from "@/registry/dahomey/mdxcn/graph-score/graph-score";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphScore title="REVUE">
        <ul>
          <li>Performance: 4/5</li>
          <li>Accessibilité: 5/5</li>
          <li>
            <strong>Documentation: 2.5/5</strong>
          </li>
          <li>Animation: 4/5</li>
        </ul>
      </GraphScore>
    </div>
  );
}
