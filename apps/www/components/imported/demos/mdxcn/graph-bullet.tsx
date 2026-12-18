"use client";

/**
 * Réel contre objectif demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphBullet } from "@/registry/dahomey/mdxcn/graph-bullet/graph-bullet";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphBullet title="BUDGET">
        <ul>
          <li>Design: 42 / 40</li>
          <li>Animation: 18 / 24</li>
          <li>Documentation: 9 / 12</li>
        </ul>
      </GraphBullet>
    </div>
  );
}
