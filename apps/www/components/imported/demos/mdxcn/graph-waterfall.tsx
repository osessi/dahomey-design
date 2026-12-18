"use client";

/**
 * Cascade demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphWaterfall } from "@/registry/dahomey/mdxcn/graph-waterfall/graph-waterfall";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphWaterfall palette="duo" title="MARGE">
        <ul>
          <li>Chiffre d'affaires: 48</li>
          <li>Remboursements: -6</li>
          <li>Hébergement: -4</li>
          <li>Bénéfice: 38</li>
        </ul>
      </GraphWaterfall>
    </div>
  );
}
