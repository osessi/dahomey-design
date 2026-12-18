"use client";

/**
 * Mini-courbe en blocs demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphSpark } from "@/registry/dahomey/mdxcn/graph-spark/graph-spark";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphSpark title="DÉPLOIEMENTS">
        <p>2 3 0*3 5 8 6 9 : trois jours calmes, puis une semaine chargée</p>
      </GraphSpark>
    </div>
  );
}
