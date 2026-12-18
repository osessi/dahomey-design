"use client";

/**
 * Écart de valeurs demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphDiff } from "@/registry/dahomey/mdxcn/graph-diff/graph-diff";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphDiff palette="duo" title="POIDS DU PAQUET">
        <ul>
          <li>dépendances: 84 kb</li>
          <li>application: +31 kb</li>
          <li>cartes de source: -12 kb</li>
          <li>
            <strong>livré: 103 kb</strong>
          </li>
        </ul>
      </GraphDiff>
    </div>
  );
}
