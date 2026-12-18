"use client";

/**
 * Hero 404 Quadrant Occlusion demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuadrantOcclusion404 } from "@/registry/dahomey/helpmarq/hero-404-quadrant-occlusion";

export default function QuadrantOcclusion404Demo() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / hero-404-quadrant-occlusion
        </span>
      </header>

      {/* the disc orbiting the numerals is drawn from the same half-cell
          quadrant-glyph grid as the "404" itself — watch its curved edge
          stay crisp where every other ASCII component in this registry
          would stair-step at one glyph per cell */}
      <QuadrantOcclusion404 className="min-h-0 flex-1">
        <p className="max-w-md font-mono text-sm text-muted-foreground">
          This route doesn't resolve. The occluder above is rendered at the
          same sub-cell precision as the numerals — no image, no SVG, just
          glyphs.
        </p>
        <a
          href="#docs"
          className="mt-2 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Back to safety
        </a>
      </QuadrantOcclusion404>

      <footer className="flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          ERR 404 / route unresolved
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          trace: quadrant grid / half-cell occlusion
        </span>
      </footer>
    </main>
  );
}
