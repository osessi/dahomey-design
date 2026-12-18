"use client";

/**
 * Grille d'activité demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphActivity } from "@/registry/dahomey/mdxcn/graph-activity/graph-activity";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphActivity title="CONTRIBUTIONS">
        <ul>
          <li>2026-03-02: 1 3 0 4 2 0*2 5 6 2 3 1 0*2 2 4 7 3 5 0*2 1 2 0 3 4 0*3</li>
        </ul>
      </GraphActivity>
    </div>
  );
}
