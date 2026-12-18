"use client";

/**
 * Rangée de chiffres clés demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphStat } from "@/registry/dahomey/mdxcn/graph-stat/graph-stat";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphStat title="CETTE SEMAINE">
        <ul>
          <li>12400 visites</li>
          <li>4100 copies</li>
          <li>
            <strong>860 installations</strong>
          </li>
        </ul>
      </GraphStat>
    </div>
  );
}
