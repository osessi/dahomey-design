"use client";

/**
 * Empty State Mezzotint demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Mezzotint } from "@/registry/dahomey/helpmarq/empty-state-mezzotint";

export default function MezzotintDemo() {
  return (
    <div
      data-mezzotint-card
      className="flex min-h-screen flex-col items-center justify-center gap-14 px-6"
    >
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / empty-state-mezzotint
      </p>

      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-xl border border-border bg-surface-1 px-10 py-14 text-center">
        {/* The plate is purely decorative (aria-hidden inside the component)
            — heading, description and the CTA below are the empty state's
            real, screen-reader-visible content, never encoded in the glyph
            art. --ns-accent stays out of the plate entirely and only shows
            up here, on the interactive button. */}
        <Mezzotint size={140} />
        <div className="flex flex-col gap-1.5">
          <h2 className="text-sm font-medium text-foreground">No plates yet</h2>
          <p className="max-w-xs text-sm text-muted-foreground">
            Once you add one, it will show up here.
          </p>
        </div>
        <button
          type="button"
          className="rounded-sm bg-primary px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
        >
          Create your first item
        </button>
      </div>
    </div>
  );
}
