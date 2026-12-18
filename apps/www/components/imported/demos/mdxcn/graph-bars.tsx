"use client";

/**
 * Barres avant / après demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphBars } from "@/registry/dahomey/mdxcn/graph-bars/graph-bars";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphBars palette="duo" title="DÉBIT">
        <ul>
          <li>avant: 2 4 3 5 2</li>
          <li>
            <strong>après</strong>: 2 4 3 5 2
          </li>
        </ul>
      </GraphBars>
    </div>
  );
}
