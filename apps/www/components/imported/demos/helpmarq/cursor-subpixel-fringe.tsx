"use client";

/**
 * Cursor Subpixel Fringe demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SubpixelFringe } from "@/registry/dahomey/helpmarq/cursor-subpixel-fringe";

export default function SubpixelFringeDemo() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      <header className="z-10 flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / cursor-subpixel-fringe
        </span>
      </header>
      {/* three luminance slivers per cell stand in for LCD's RGB stripe
          triad; they splay and diverge in value near the cursor (or the
          idle sweep target), and shimmer everywhere at rest */}
      <SubpixelFringe className="min-h-0 flex-1" />
      <footer className="z-10 flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          LCD subpixel stripes, re-hinted in luminance only
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          move the cursor to splay the field
        </span>
      </footer>
    </main>
  );
}
