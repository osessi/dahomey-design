"use client";

/**
 * Indicateur et mini-courbe demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphKpi } from "@/registry/dahomey/mdxcn/graph-kpi/graph-kpi";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphKpi title="LECTURES">
        <p>
          <strong>12400</strong> cette semaine : +18%
        </p>
        <p>4 5 5 6 8 7 9 8 11 10 12 14</p>
      </GraphKpi>
    </div>
  );
}
