"use client";

/**
 * Schéma de processus demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphFlow } from "@/registry/dahomey/mdxcn/graph-flow/graph-flow";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphFlow title="INTERFACE OPTIMISTE">
        <p>clic → serveur → mise à jour</p>
        <p>
          clic → <strong>mise à jour</strong> → <em>le serveur suit</em>
        </p>
      </GraphFlow>
    </div>
  );
}
