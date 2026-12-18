"use client";

/**
 * Jauge en caractères demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphMeter } from "@/registry/dahomey/mdxcn/graph-meter/graph-meter";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphMeter caption="des caractères, pas une barre de progression" title="LIVRÉ" value="67%" />
    </div>
  );
}
