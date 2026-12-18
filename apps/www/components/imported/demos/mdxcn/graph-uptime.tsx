"use client";

/**
 * Disponibilité par jour demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphUptime } from "@/registry/dahomey/mdxcn/graph-uptime/graph-uptime";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphUptime days={Array.from({ length: 90 }, (_, index) => (index === 41 || index === 42 ? "down" : index === 18 || index === 60 || index === 61 ? "degraded" : "ok"))} from="1er juin" title="API" to="29 août" />
    </div>
  );
}
