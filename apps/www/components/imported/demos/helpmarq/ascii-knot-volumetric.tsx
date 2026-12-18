"use client";

/**
 * ASCII Knot Volumetric demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KnotRender } from "@/registry/dahomey/helpmarq/ascii-knot-volumetric";

export default function KnotRenderDemo() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / ascii-knot-volumetric
        </span>
      </header>
      {/* drag to spin on both axes; the tube's own crossings resolve
          correctly from any angle via the same depth buffer that shades it */}
      <KnotRender className="min-h-0 flex-1" />
      <footer className="flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          drag to rotate — volumetric tube, Frenet frame, real crossings
        </span>
        <span className="font-mono text-xs text-muted-foreground">zero deps / inline trig</span>
      </footer>
    </main>
  );
}
