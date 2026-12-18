"use client";

/**
 * Background Engine Turn Guilloche demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GuillocheField } from "@/registry/dahomey/helpmarq/background-engine-turn-guilloche";

export default function GuillocheFieldDemo() {
  return (
    <main className="min-h-screen bg-background">
      {/* hover to tilt — the lathe ratio wobbles a little harder, like
          checking a banknote's security thread under angled light. the
          weave keeps drifting on its own with no input at all. */}
      <GuillocheField>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / background-engine-turn-guilloche
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          Engraved, never repeating.
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground sm:text-base">
          Three rose-engine passes at close, unequal ratios, beating against
          each other the way two guilloché screens do on a printed note.
        </p>
        <a
          href="#docs"
          className="mt-2 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Read the docs
        </a>
      </GuillocheField>
    </main>
  );
}
