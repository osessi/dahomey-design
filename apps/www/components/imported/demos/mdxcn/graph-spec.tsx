"use client";

/**
 * Fiche technique demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphSpec } from "@/registry/dahomey/mdxcn/graph-spec/graph-spec";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphSpec title="TYPOGRAPHIE">
        <ul>
          <li>Famille: Geist Mono</li>
          <li>Corps: 14 / 21</li>
          <li>Approche: +0.02em</li>
          <li>Chiffres: tabulaires</li>
          <li>
            <strong>Accent: --primary</strong>
          </li>
        </ul>
      </GraphSpec>
    </div>
  );
}
