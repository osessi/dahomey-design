"use client";

/**
 * Hero Beam Glyph demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HeroBeamGlyph } from "@/registry/dahomey/helpmarq/hero-beam-glyph";

export default function HeroBeamGlyphDemo() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      <header className="z-10 flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / hero-beam-glyph
        </span>
      </header>
      {/* the wordmark is drawn, not typeset — a vector beam retraces it 36
          times a second, glowing brighter at every corner it slows into */}
      <HeroBeamGlyph text="SIGNAL" className="min-h-0 flex-1">
        <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
          traced, not typeset
        </p>
      </HeroBeamGlyph>
      <footer className="z-10 flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          move near the wordmark to disturb the beam
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          vector stroke font / canvas
        </span>
      </footer>
    </main>
  );
}
