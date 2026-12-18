"use client";

/**
 * Liste de contrôle demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphCheck } from "@/registry/dahomey/mdxcn/graph-check/graph-check";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphCheck title="LANCEMENT">
        <ul>
          <li>[x] figer les jetons</li>
          <li>[x] publier le registre</li>
          <li>[ ] rédiger le bilan : encore ouvert</li>
        </ul>
      </GraphCheck>
    </div>
  );
}
