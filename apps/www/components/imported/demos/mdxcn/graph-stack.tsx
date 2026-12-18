"use client";

/**
 * Parts empilées demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphStack } from "@/registry/dahomey/mdxcn/graph-stack/graph-stack";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphStack palette="multi" title="POIDS DES PAGES">
        <ul>
          <li>vitrine: 48 js, 22 css, 30 images</li>
          <li>documentation: 28 js, 18 css, 54 images</li>
        </ul>
      </GraphStack>
    </div>
  );
}
