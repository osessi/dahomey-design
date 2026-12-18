"use client";

/**
 * Courbe en colonnes demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphPlot } from "@/registry/dahomey/mdxcn/graph-plot/graph-plot";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphPlot title="INSCRIPTIONS" variant="line">
        <ul>
          <li>Lun: 12</li>
          <li>Mar: 18</li>
          <li>Mer: 15</li>
          <li>Jeu: 24</li>
          <li>Ven: 31</li>
        </ul>
      </GraphPlot>
    </div>
  );
}
