"use client";

/**
 * Tag Input Tear demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TearTab } from "@/registry/dahomey/helpmarq/tag-input-tear";

export default function TearTabDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / tag-input-tear
        </p>
        <TearTab
          label="Recipients"
          placeholder="Add a recipient…"
          defaultTags={["design", "engineering", "growth", "on-call", "p1"]}
        />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          Drag a chip down past the perforation to tear it off — release early
          and it springs back. Delete/Backspace on a focused chip removes it
          instantly; Ctrl+Z undoes.
        </p>
      </div>
    </main>
  );
}
