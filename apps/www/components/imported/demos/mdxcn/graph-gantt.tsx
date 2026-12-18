"use client";

/**
 * Planning en barres demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphGantt } from "@/registry/dahomey/mdxcn/graph-gantt/graph-gantt";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphGantt progress={0.58} stage="développement" ticks={["T1", "T2", "T3", "T4"]} title="LANCEMENT">
        <ul>
          <li>design: 0 0.35 1</li>
          <li>
            <strong>développement</strong>: 0.2 0.75 0.55
          </li>
          <li>documentation: 0.55 0.9 0.2</li>
          <li>lancement: 0.85 1</li>
        </ul>
      </GraphGantt>
    </div>
  );
}
