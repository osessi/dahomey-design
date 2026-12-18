"use client";

/**
 * Frise verticale demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphTimeline } from "@/registry/dahomey/mdxcn/graph-timeline/graph-timeline";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphTimeline title="LIVRÉ">
        <ul>
          <li>12 mars: la commande copie les fichiers</li>
          <li>
            <strong>18 mars: documentation et aperçus en direct</strong>
          </li>
          <li>
            <em>2 avril: registre référencé</em>
          </li>
        </ul>
      </GraphTimeline>
    </div>
  );
}
