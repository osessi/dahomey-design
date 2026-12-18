"use client";

/**
 * Dock Cursor Magnify demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MagneticDock } from "@/registry/dahomey/helpmarq/dock-cursor-magnify";

const ITEMS = ["N", "S", "U", "I", "◆", "▲", "●", "✦", "■"];

export default function MagneticDockDemo() {
  return (
    <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 [background-image:radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      <div className="relative">
        <div className="relative rounded-md border border-foreground/10 bg-surface-1/60 p-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-xl">
          <MagneticDock>
            {ITEMS.map((glyph) => (
              <button
                key={glyph}
                aria-label={`item ${glyph}`}
                className="flex h-12 w-12 items-center justify-center rounded-sm border border-foreground/10 bg-surface-1 font-mono text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {glyph}
              </button>
            ))}
          </MagneticDock>
        </div>
        {/* ambient contact shadow — grounds the dock like a real taskbar */}
        <div
          aria-hidden
          className="absolute inset-x-6 -bottom-3 h-3 rounded-full bg-foreground/15 blur-md"
        />
      </div>
    </div>
  );
}
