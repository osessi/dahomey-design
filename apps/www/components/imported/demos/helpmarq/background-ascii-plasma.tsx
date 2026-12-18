"use client";

/**
 * Background ASCII Plasma demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlyphTide } from "@/registry/dahomey/helpmarq/background-ascii-plasma";

export default function GlyphTideDemo() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      <header className="z-10 flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / background-ascii-plasma
        </span>
      </header>
      {/* drag across the field — it pushes outward from the cursor and
          relaxes back over a second or two */}
      <GlyphTide className="min-h-0 flex-1" />
      <footer className="z-10 flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          drag to disturb the field
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          three octaves / value noise
        </span>
      </footer>
    </main>
  );
}
