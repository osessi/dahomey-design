"use client";

/**
 * Entonnoir de conversion demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphFunnel } from "@/registry/dahomey/mdxcn/graph-funnel/graph-funnel";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphFunnel stage="installation" title="INSTALLATION">
        <ul>
          <li>12400 visites</li>
          <li>4100 copies</li>
          <li>860 installation</li>
        </ul>
      </GraphFunnel>
    </div>
  );
}
